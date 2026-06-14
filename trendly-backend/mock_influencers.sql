-- ============================================================
-- МОК-ДАННЫЕ для тестирования поиска блогеров
-- Удалить одной командой:
--   DELETE FROM "InfluencerProfiles" WHERE "Id"::text LIKE 'a1000000%';
-- ============================================================

DO $$
DECLARE
  profiles UUID[] := ARRAY[
    'a1000000-0000-0000-0000-000000000001'::uuid,
    'a1000000-0000-0000-0000-000000000002'::uuid,
    'a1000000-0000-0000-0000-000000000003'::uuid,
    'a1000000-0000-0000-0000-000000000004'::uuid,
    'a1000000-0000-0000-0000-000000000005'::uuid,
    'a1000000-0000-0000-0000-000000000006'::uuid,
    'a1000000-0000-0000-0000-000000000007'::uuid,
    'a1000000-0000-0000-0000-000000000008'::uuid,
    'a1000000-0000-0000-0000-000000000009'::uuid,
    'a1000000-0000-0000-0000-000000000010'::uuid,
    'a1000000-0000-0000-0000-000000000011'::uuid,
    'a1000000-0000-0000-0000-000000000012'::uuid,
    'a1000000-0000-0000-0000-000000000013'::uuid,
    'a1000000-0000-0000-0000-000000000014'::uuid,
    'a1000000-0000-0000-0000-000000000015'::uuid,
    'a1000000-0000-0000-0000-000000000016'::uuid,
    'a1000000-0000-0000-0000-000000000017'::uuid,
    'a1000000-0000-0000-0000-000000000018'::uuid,
    'a1000000-0000-0000-0000-000000000019'::uuid,
    'a1000000-0000-0000-0000-000000000020'::uuid
  ];
  accounts UUID[] := ARRAY[
    'b1000000-0000-0000-0000-000000000001'::uuid,
    'b1000000-0000-0000-0000-000000000002'::uuid,
    'b1000000-0000-0000-0000-000000000003'::uuid,
    'b1000000-0000-0000-0000-000000000004'::uuid,
    'b1000000-0000-0000-0000-000000000005'::uuid,
    'b1000000-0000-0000-0000-000000000006'::uuid,
    'b1000000-0000-0000-0000-000000000007'::uuid,
    'b1000000-0000-0000-0000-000000000008'::uuid,
    'b1000000-0000-0000-0000-000000000009'::uuid,
    'b1000000-0000-0000-0000-000000000010'::uuid,
    'b1000000-0000-0000-0000-000000000011'::uuid,
    'b1000000-0000-0000-0000-000000000012'::uuid,
    'b1000000-0000-0000-0000-000000000013'::uuid,
    'b1000000-0000-0000-0000-000000000014'::uuid,
    'b1000000-0000-0000-0000-000000000015'::uuid,
    'b1000000-0000-0000-0000-000000000016'::uuid,
    'b1000000-0000-0000-0000-000000000017'::uuid,
    'b1000000-0000-0000-0000-000000000018'::uuid,
    'b1000000-0000-0000-0000-000000000019'::uuid,
    'b1000000-0000-0000-0000-000000000020'::uuid
  ];
  names TEXT[] := ARRAY[
    'Dilnoza Yusupova','Bobur Toshmatov','Shahnoza Karimova','Jasur Mirzayev',
    'Malika Nazarova','Sardor Xoliqov','Zulfiya Rahimova','Otabek Normatov',
    'Nargiza Sobirov','Ulugbek Qodirov','Feruza Xasanova','Sherzod Ergashev',
    'Mohira Yunusova','Doniyor Salimov','Barno Tursunova','Akbar Jurayev',
    'Gulnora Ismoilova','Ravshan Abdullayev','Sabohat Hamidova','Timur Holmatov'
  ];
  handles TEXT[] := ARRAY[
    'dilnoza_uz','bobur_blogger','shahnoza_style','jasur_travel',
    'malika_beauty','sardor_food','zulfiya_fashion','otabek_tech',
    'nargiza_life','ulugbek_fitness','feruza_cooking','sherzod_cars',
    'mohira_vlogs','doniyor_music','barno_kids','akbar_comedy',
    'gulnora_art','ravshan_sport','sabohat_edu','timur_gaming'
  ];
  followers BIGINT[] := ARRAY[
    450000,1200000,320000,890000,
    670000,2100000,540000,380000,
    1500000,290000,760000,430000,
    980000,1100000,620000,3400000,
    270000,810000,490000,1800000
  ];
  er NUMERIC[] := ARRAY[
    0.042,0.031,0.058,0.025,
    0.067,0.019,0.045,0.072,
    0.028,0.083,0.039,0.051,
    0.033,0.022,0.061,0.015,
    0.088,0.044,0.037,0.027
  ];
  genders TEXT[] := ARRAY[
    'Female','Male','Female','Male',
    'Female','Male','Female','Male',
    'Female','Male','Female','Male',
    'Female','Male','Female','Male',
    'Female','Male','Female','Male'
  ];
  i INT;
BEGIN
  FOR i IN 1..20 LOOP
    INSERT INTO "InfluencerProfiles"
      ("Id","UserId","FullName","Bio","Gender","Country","Source","Languages","CreatedAt","UpdatedAt")
    VALUES (
      profiles[i], NULL, names[i],
      'Узбекистонлик блогер | ' || handles[i],
      genders[i],
      'Uzbekistan',
      'Discovered',
      ARRAY[]::text[],
      NOW(), NOW()
    )
    ON CONFLICT ("Id") DO NOTHING;

    INSERT INTO "SocialAccounts"
      ("Id","InfluencerProfileId","Provider","ExternalId","Handle","IsPrimary","LastSyncedAt","CreatedAt","UpdatedAt")
    VALUES (
      accounts[i], profiles[i],
      'Instagram',
      'MOCK_' || handles[i],
      handles[i],
      TRUE, NOW(), NOW(), NOW()
    )
    ON CONFLICT ("Id") DO NOTHING;

    INSERT INTO "SocialAccountStats"
      ("Id","SocialAccountId","FollowerCount","FollowingCount","PostCount",
       "AverageLikes","AverageComments","EngagementRate","LastSyncedAt","UpdatedAt")
    VALUES (
      gen_random_uuid(), accounts[i],
      followers[i],
      followers[i] / 100,
      50 + i * 12,
      (followers[i] * er[i] * 0.7)::BIGINT,
      (followers[i] * er[i] * 0.05)::BIGINT,
      er[i],
      NOW(), NOW()
    );
  END LOOP;

  RAISE NOTICE 'Готово! 20 мок-блогеров вставлено.';
  RAISE NOTICE 'Чтобы удалить: DELETE FROM "InfluencerProfiles" WHERE "Id"::text LIKE ''a1000000%%'';';
END $$;
