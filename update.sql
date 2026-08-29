UPDATE "RaceResult" rr
SET finish_time = '00:26.23' 
FROM "Registration" r
JOIN "Athlete" a ON r.athlete_id = a.id
JOIN "SwimmingCategory" c ON r.category_id = c.id
WHERE rr.registration_id = r.id
  AND a.full_name ILIKE '%Norman Aditya Aristo%' 
  AND c.name ILIKE '%Bebas%'; 

UPDATE "RaceResult" rr
SET finish_time = '00:26.27' 
FROM "Registration" r
JOIN "Athlete" a ON r.athlete_id = a.id
JOIN "SwimmingCategory" c ON r.category_id = c.id
WHERE rr.registration_id = r.id
  AND a.full_name ILIKE '%Najmi Athwi Fathin%' 
  AND c.name ILIKE '%Bebas%'; 

SELECT a.full_name, c.name, rr.finish_time
FROM "RaceResult" rr
JOIN "Registration" r ON rr.registration_id = r.id
JOIN "Athlete" a ON r.athlete_id = a.id
JOIN "SwimmingCategory" c ON r.category_id = c.id
WHERE a.full_name ILIKE '%Norman Aditya%' OR a.full_name ILIKE '%Najmi Athwi%';
