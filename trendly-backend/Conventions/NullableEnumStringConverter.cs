using System.Buffers;
using System.Collections.Concurrent;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Trendly.Conventions;

/// <summary>
/// JSON converter factory for enum properties (both <c>TEnum</c> and
/// <c>Nullable&lt;TEnum&gt;</c>) that is deliberately lenient about wire
/// formats the frontend tends to send:
///
/// <list type="bullet">
///   <item><c>""</c> / whitespace on a nullable enum → <c>null</c></item>
///   <item><c>"BrandAwareness"</c> exact-case → match (existing behavior)</item>
///   <item><c>"brandAwareness"</c> case-insensitive → match</item>
///   <item><c>"brand_awareness"</c>, <c>"brand-awareness"</c>, <c>"brand awareness"</c>
///         → match by stripping <c>_-</c> / whitespace before comparing</item>
///   <item>Numeric value → match if defined on the enum</item>
/// </list>
///
/// The strict <see cref="JsonStringEnumConverter"/> rejects everything except
/// the first two, which causes deserialization to fail and the controller's
/// <c>req</c> parameter to come through as null. Keeping this lenient at the
/// edge means the frontend can ship snake_case without coordinating a release.
/// Required (non-nullable) enums still reject empty strings - only nullable
/// targets fall through to <c>null</c>.
/// </summary>
public sealed class LenientEnumStringConverterFactory : JsonConverterFactory
{
    public override bool CanConvert(Type typeToConvert)
    {
        if (typeToConvert.IsEnum) return true;
        if (typeToConvert.IsGenericType && typeToConvert.GetGenericTypeDefinition() == typeof(Nullable<>))
            return Nullable.GetUnderlyingType(typeToConvert)!.IsEnum;
        return false;
    }

    public override JsonConverter CreateConverter(Type typeToConvert, JsonSerializerOptions options)
    {
        var enumType = Nullable.GetUnderlyingType(typeToConvert) ?? typeToConvert;
        var isNullable = Nullable.GetUnderlyingType(typeToConvert) is not null;
        var converterType = isNullable
            ? typeof(LenientNullableEnumConverter<>).MakeGenericType(enumType)
            : typeof(LenientEnumConverter<>).MakeGenericType(enumType);
        return (JsonConverter)Activator.CreateInstance(converterType)!;
    }
}

internal static class EnumNameLookup<TEnum> where TEnum : struct, Enum
{
    /// <summary>Map of normalized name (lowercased, no <c>_-</c>/whitespace) → enum value.</summary>
    public static readonly IReadOnlyDictionary<string, TEnum> ByNormalizedName = BuildIndex();

    private static Dictionary<string, TEnum> BuildIndex()
    {
        var values = (TEnum[])Enum.GetValues(typeof(TEnum));
        var dict = new Dictionary<string, TEnum>(values.Length, StringComparer.Ordinal);
        foreach (var v in values)
        {
            dict[Normalize(v.ToString())] = v;
        }
        return dict;
    }

    public static string Normalize(string raw)
    {
        var buffer = ArrayPool<char>.Shared.Rent(raw.Length);
        try
        {
            var len = 0;
            foreach (var ch in raw)
            {
                if (ch is '_' or '-' || char.IsWhiteSpace(ch)) continue;
                buffer[len++] = char.ToLowerInvariant(ch);
            }
            return new string(buffer, 0, len);
        }
        finally
        {
            ArrayPool<char>.Shared.Return(buffer);
        }
    }
}

internal static class LenientEnumReader
{
    public static bool TryRead<TEnum>(string? raw, out TEnum value) where TEnum : struct, Enum
    {
        value = default;
        if (string.IsNullOrEmpty(raw)) return false;

        if (Enum.TryParse(raw, ignoreCase: true, out value)) return true;

        var normalized = EnumNameLookup<TEnum>.Normalize(raw);
        if (normalized.Length == 0) return false;
        if (EnumNameLookup<TEnum>.ByNormalizedName.TryGetValue(normalized, out value)) return true;
        return false;
    }

    public static bool TryReadNumeric<TEnum>(long n, out TEnum value) where TEnum : struct, Enum
    {
        value = default;
        var underlyingType = Enum.GetUnderlyingType(typeof(TEnum));
        try
        {
            var boxed = Convert.ChangeType(n, underlyingType);
            if (!Enum.IsDefined(typeof(TEnum), boxed)) return false;
            value = (TEnum)Enum.ToObject(typeof(TEnum), n);
            return true;
        }
        catch
        {
            return false;
        }
    }
}

internal sealed class LenientEnumConverter<TEnum> : JsonConverter<TEnum> where TEnum : struct, Enum
{
    public override TEnum Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        switch (reader.TokenType)
        {
            case JsonTokenType.String:
                var raw = reader.GetString();
                if (LenientEnumReader.TryRead(raw, out TEnum parsed)) return parsed;
                throw new JsonException($"Cannot convert \"{raw}\" to {typeof(TEnum).Name}.");
            case JsonTokenType.Number:
                if (reader.TryGetInt64(out var n) && LenientEnumReader.TryReadNumeric(n, out TEnum numeric))
                    return numeric;
                throw new JsonException($"Cannot convert numeric value to {typeof(TEnum).Name}.");
            default:
                throw new JsonException($"Unexpected token {reader.TokenType} for {typeof(TEnum).Name}.");
        }
    }

    public override void Write(Utf8JsonWriter writer, TEnum value, JsonSerializerOptions options) =>
        writer.WriteStringValue(value.ToString());
}

internal sealed class LenientNullableEnumConverter<TEnum> : JsonConverter<TEnum?> where TEnum : struct, Enum
{
    public override TEnum? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        switch (reader.TokenType)
        {
            case JsonTokenType.Null:
                return null;
            case JsonTokenType.String:
                var raw = reader.GetString();
                if (string.IsNullOrWhiteSpace(raw)) return null;
                if (LenientEnumReader.TryRead(raw, out TEnum parsed)) return parsed;
                throw new JsonException($"Cannot convert \"{raw}\" to {typeof(TEnum).Name}.");
            case JsonTokenType.Number:
                if (reader.TryGetInt64(out var n) && LenientEnumReader.TryReadNumeric(n, out TEnum numeric))
                    return numeric;
                throw new JsonException($"Cannot convert numeric value to {typeof(TEnum).Name}.");
            default:
                throw new JsonException($"Unexpected token {reader.TokenType} for {typeof(TEnum).Name}?.");
        }
    }

    public override void Write(Utf8JsonWriter writer, TEnum? value, JsonSerializerOptions options)
    {
        if (value is null) writer.WriteNullValue();
        else writer.WriteStringValue(value.Value.ToString());
    }
}

