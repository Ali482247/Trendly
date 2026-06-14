using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ApplicationModels;
using Microsoft.AspNetCore.Mvc.Routing;

namespace Trendly.Conventions
{
    /// <summary>
    /// Applies a single API version prefix (e.g. "api/v1") to every controller route,
    /// so individual controllers don't have to repeat it in their [Route(...)].
    ///
    /// Controllers that want to opt out simply use an absolute route that starts
    /// with `/` (or `~/`) - those bypass the prefix and act as explicit overrides.
    /// </summary>
    public class ApiVersionPrefixConvention : IApplicationModelConvention
    {
        private readonly AttributeRouteModel _prefix;

        public ApiVersionPrefixConvention(string prefix)
        {
            _prefix = new AttributeRouteModel(new RouteAttribute(prefix));
        }

        public void Apply(ApplicationModel application)
        {
            foreach (var controller in application.Controllers)
            {
                foreach (var selector in controller.Selectors)
                {
                    if (selector.AttributeRouteModel != null)
                    {
                        selector.AttributeRouteModel = AttributeRouteModel.CombineAttributeRouteModel(
                            _prefix, selector.AttributeRouteModel);
                    }
                    else
                    {
                        selector.AttributeRouteModel = _prefix;
                    }
                }
            }
        }
    }
}
