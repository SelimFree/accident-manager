-- Accident Manager - Presentation Demo Data (Budapest)
-- Dependencies: 01-schema.sql and 02-seed.sql
-- Safe to re-run (idempotent). Adjust `total_incidents` for stress testing.

BEGIN;
SET LOCAL standard_conforming_strings = on;
SET LOCAL client_encoding = 'UTF8';

SELECT pg_advisory_xact_lock(483721, 4);

DO $demo$
DECLARE
    -- Change to 2000+ only for database/PostGIS stress testing
    total_incidents integer := 160;
    first_demo_id uuid := md5('bp-demo-inc-1')::uuid;

    admin_uid uuid;
    worker_uid uuid;
    reporter_ids uuid[];
    commenter_ids uuid[];

    -- 8 real Budapest hubs: (name, street, lng, lat, spread_deg)
    hub_names text[] := ARRAY[
        'Deák Ferenc tér', 'Blaha Lujza tér', 'Nyugati tér', 'Keleti pályaudvar',
        'Széll Kálmán tér', 'Móricz Zsigmond körtér', 'Oktogon', 'Árpád híd'
    ];
    hub_streets text[] := ARRAY[
        'Károly körút', 'Rákóczi út', 'Teréz körút', 'Kerepesi út',
        'Margit körút', 'Bartók Béla út', 'Andrássy út', 'Róbert Károly körút'
    ];
    hub_lngs double precision[] := ARRAY[19.0545, 19.0706, 19.0558, 19.0828, 19.0245, 19.0470, 19.0634, 19.0655];
    hub_lats double precision[] := ARRAY[47.4979, 47.4972, 47.5103, 47.4998, 47.5071, 47.4774, 47.5054, 47.5310];

    -- Categories matching public.incident_category
    categories text[] := ARRAY['accident', 'pothole', 'road_work', 'road_closure', 'traffic_light', 'other'];

    -- Realistic titles & descriptions per category
    i integer;
    hub_idx integer;
    cat text;
    sev text;
    st text;
    r_val double precision;
    lng double precision;
    lat double precision;
    inc_id uuid;
    rep_id uuid;
    title_txt text;
    desc_txt text;

    created_ts timestamptz;
    updated_ts timestamptz;
    starts_ts timestamptz;
    ends_ts timestamptz;
    age_minutes integer;
BEGIN
    -- Idempotency check
    IF EXISTS (SELECT 1 FROM public.accidents WHERE accident_id = first_demo_id) THEN
        RAISE NOTICE 'Presentation demo dataset already exists; skipping.';
        RETURN;
    END IF;

    -- Verify 02-seed.sql ran
    SELECT user_id INTO admin_uid
    FROM public.users WHERE email = 'admin@student.com' AND role = 'admin';
    SELECT user_id INTO worker_uid
    FROM public.users WHERE email = 'worker@student.com';

    IF admin_uid IS NULL OR worker_uid IS NULL THEN
        RAISE EXCEPTION 'Seed users missing. Run 02-seed.sql first.';
    END IF;

    -- Make random() deterministic for consistent presentations
    PERFORM setseed(0.42);

    -- 1. Seed realistic demo citizens
    INSERT INTO public.users (name, email, password_hash, role, is_active, created_at)
    VALUES
        ('Ádám Kovács', 'adam.kovacs@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Eszter Nagy', 'eszter.nagy@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Bence Szabó', 'bence.szabo@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Réka Tóth', 'reka.toth@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Gábor Horváth', 'gabor.horvath@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Anna Varga', 'anna.varga@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Selim Altayev', 'selim.altayev@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Airchurok Kanatbekova', 'airchurok.kanatbekova@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days'),
        ('Gerardo Llumiquinga', 'gerardo.llumiquinga@example.com', 'NEEDS_HASHING', 'user', true, CURRENT_TIMESTAMP - INTERVAL '60 days')
    ON CONFLICT (email) DO NOTHING;

    SELECT array_agg(user_id) INTO reporter_ids
    FROM public.users
    WHERE email LIKE '%@example.com';

    commenter_ids := array_append(reporter_ids, worker_uid);

    -- 2. Generate clustered Budapest incidents
    FOR i IN 1..total_incidents LOOP
        inc_id := md5('bp-demo-inc-' || i)::uuid;

        -- Weighted hub selection (heavier activity at Blaha, Deák, Nyugati, Keleti)
        r_val := random();
        IF r_val < 0.18 THEN hub_idx := 1;
        ELSIF r_val < 0.36 THEN hub_idx := 2;
        ELSIF r_val < 0.52 THEN hub_idx := 3;
        ELSIF r_val < 0.66 THEN hub_idx := 4;
        ELSIF r_val < 0.77 THEN hub_idx := 5;
        ELSIF r_val < 0.87 THEN hub_idx := 6;
        ELSIF r_val < 0.94 THEN hub_idx := 7;
        ELSE hub_idx := 8;
        END IF;

        -- Bell-curve jitter (~200-500m around hub center) for natural heatmap hotspots
        lng := hub_lngs[hub_idx] + (random() + random() + random() - 1.5) * 0.0055;
        lat := hub_lats[hub_idx] + (random() + random() + random() - 1.5) * 0.0038;

        -- Weighted category distribution (all 6 categories represented)
        r_val := random();
        IF r_val < 0.28 THEN cat := 'accident';
        ELSIF r_val < 0.50 THEN cat := 'pothole';
        ELSIF r_val < 0.68 THEN cat := 'road_work';
        ELSIF r_val < 0.80 THEN cat := 'road_closure';
        ELSIF r_val < 0.91 THEN cat := 'traffic_light';
        ELSE cat := 'other';
        END IF;

        -- Weighted severity (25% high, 45% medium, 30% low)
        r_val := random();
        IF r_val < 0.25 THEN sev := 'high';
        ELSIF r_val < 0.70 THEN sev := 'medium';
        ELSE sev := 'low';
        END IF;

        -- Weighted status (52% approved, 22% pending, 19% resolved, 7% rejected)
        r_val := random();
        IF r_val < 0.52 THEN st := 'approved';
        ELSIF r_val < 0.74 THEN st := 'pending';
        ELSIF r_val < 0.93 THEN st := 'resolved';
        ELSE st := 'rejected';
        END IF;

        -- Spread timestamps smoothly across the last 28 days (with ~15% in the last 3 hours)
        IF i <= GREATEST(12, total_incidents / 10) THEN
            age_minutes := 10 + floor(random() * 180)::integer;
        ELSE
            age_minutes := 180 + floor(random() * (28 * 1440))::integer;
        END IF;

        created_ts := CURRENT_TIMESTAMP - (age_minutes || ' minutes')::interval;
        starts_ts := created_ts - ((5 + floor(random() * 20)::integer) || ' minutes')::interval;

        IF st = 'pending' THEN
            updated_ts := created_ts;
            ends_ts := NULL;
        ELSIF st = 'resolved' THEN
            ends_ts := LEAST(CURRENT_TIMESTAMP, created_ts + ((60 + floor(random() * 720)::integer) || ' minutes')::interval);
            updated_ts := ends_ts;
        ELSE
            updated_ts := LEAST(CURRENT_TIMESTAMP, created_ts + ((10 + floor(random() * 90)::integer) || ' minutes')::interval);
            ends_ts := NULL;
        END IF;

        -- Give ~10% of reports to worker@student.com so "Yours" badge shows immediately
        IF i % 10 = 0 THEN
            rep_id := worker_uid;
        ELSE
            rep_id := reporter_ids[1 + (i % array_length(reporter_ids, 1))];
        END IF;

        -- Build realistic title & description
        CASE cat
            WHEN 'accident' THEN
                title_txt := CASE sev
                    WHEN 'high' THEN 'Multi-vehicle collision blocking lanes on ' || hub_streets[hub_idx]
                    WHEN 'medium' THEN 'Two-car rear-end collision near ' || hub_names[hub_idx]
                    ELSE 'Minor fender bender on ' || hub_streets[hub_idx]
                END;
                desc_txt := 'Reported near ' || hub_names[hub_idx] || '. Emergency hazard lights are active and traffic is merging around the affected lane.';
            WHEN 'pothole' THEN
                title_txt := CASE sev
                    WHEN 'high' THEN 'Deep asphalt collapse on ' || hub_streets[hub_idx]
                    WHEN 'medium' THEN 'Cluster of potholes near ' || hub_names[hub_idx]
                    ELSE 'Damaged road surface on ' || hub_streets[hub_idx]
                END;
                desc_txt := 'Uneven pavement near ' || hub_names[hub_idx] || ' causing vehicles and cyclists to swerve out of the right lane.';
            WHEN 'road_work' THEN
                title_txt := CASE sev
                    WHEN 'high' THEN 'Major carriageway reconstruction on ' || hub_streets[hub_idx]
                    WHEN 'medium' THEN 'Utility trench repairs near ' || hub_names[hub_idx]
                    ELSE 'Lane marking maintenance on ' || hub_streets[hub_idx]
                END;
                desc_txt := 'Active maintenance zone near ' || hub_names[hub_idx] || '. Temporary cones are restricting capacity during peak hours.';
            WHEN 'road_closure' THEN
                title_txt := CASE sev
                    WHEN 'high' THEN 'Full carriageway closure on ' || hub_streets[hub_idx]
                    WHEN 'medium' THEN 'Partial lane closure near ' || hub_names[hub_idx]
                    ELSE 'Short access restriction off ' || hub_streets[hub_idx]
                END;
                desc_txt := 'Traffic is being diverted around ' || hub_names[hub_idx] || '. Expect moderate queues along adjacent streets.';
            WHEN 'traffic_light' THEN
                title_txt := CASE sev
                    WHEN 'high' THEN 'Traffic signals completely dark at ' || hub_names[hub_idx]
                    WHEN 'medium' THEN 'Flashing amber signal malfunction on ' || hub_streets[hub_idx]
                    ELSE 'Delayed pedestrian crossing signal near ' || hub_names[hub_idx]
                END;
                desc_txt := 'Intersection control issue at ' || hub_names[hub_idx] || '. Drivers are proceeding with caution under priority signage.';
            ELSE
                title_txt := CASE sev
                    WHEN 'high' THEN 'Disabled delivery van obstructing ' || hub_streets[hub_idx]
                    WHEN 'medium' THEN 'Fallen debris on carriageway near ' || hub_names[hub_idx]
                    ELSE 'Minor roadside obstruction on ' || hub_streets[hub_idx]
                END;
                desc_txt := 'Hazard reported near ' || hub_names[hub_idx] || '. Passing traffic is slowing down to clear the obstacle safely.';
        END CASE;

        INSERT INTO public.accidents (
            accident_id, reporter_id, title, description, status, category,
            severity, location, created_at, updated_at, starts_at, ends_at
        )
        VALUES (
            inc_id, rep_id, title_txt, desc_txt,
            st::public.accident_status,
            cat::public.incident_category,
            sev::public.incident_severity,
            ST_SetSRID(ST_MakePoint(lng, lat), 4326),
            created_ts, updated_ts, starts_ts, ends_ts
        );

        -- 3. Add realistic comments to ~30% of incidents
        IF i % 3 = 0 THEN
            INSERT INTO public.comments (comment_id, author_id, accident_id, content, created_at, updated_at)
            VALUES (
                md5('bp-demo-cmt-1-' || i)::uuid,
                commenter_ids[1 + ((i + 2) % array_length(commenter_ids, 1))],
                inc_id,
                'Just passed ' || hub_names[hub_idx] || ' — traffic is still moving slowly in the right lane.',
                LEAST(CURRENT_TIMESTAMP, created_ts + INTERVAL '15 minutes'),
                LEAST(CURRENT_TIMESTAMP, created_ts + INTERVAL '15 minutes')
            );

            -- Add an admin dispatch reply on high-severity or approved/resolved incidents
            IF sev = 'high' OR st IN ('approved', 'resolved') THEN
                INSERT INTO public.comments (comment_id, author_id, accident_id, content, created_at, updated_at)
                VALUES (
                    md5('bp-demo-cmt-2-' || i)::uuid,
                    admin_uid,
                    inc_id,
                    CASE
                        WHEN st = 'resolved' THEN 'Confirmed cleared by field crew. Marking incident as resolved.'
                        ELSE 'Report verified. Municipal dispatch has been notified and is monitoring the area.'
                    END,
                    LEAST(CURRENT_TIMESTAMP, created_ts + INTERVAL '35 minutes'),
                    LEAST(CURRENT_TIMESTAMP, created_ts + INTERVAL '35 minutes')
                );
            END IF;
        END IF;
    END LOOP;

    RAISE NOTICE 'Inserted % Budapest presentation incidents.', total_incidents;
END;
$demo$;

COMMIT;