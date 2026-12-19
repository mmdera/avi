-- Run once in Supabase SQL Editor to enable per-test reward credit status.
ALTER TABLE public.tests
ADD COLUMN IF NOT EXISTS reward_credited boolean NOT NULL DEFAULT false;

-- Keep existing test reward_amount values aligned to the new marks / 4 formula.
UPDATE public.tests
SET reward_amount = CASE
  WHEN marks <= 10.5 THEN 0
  WHEN marks >= 27.5 THEN 10
  ELSE ROUND((marks::numeric / 4), 2)
END
WHERE marks IS NOT NULL;

-- Verify
SELECT test_date, subject, title, marks,
       CASE WHEN marks <= 10.5 THEN 0
            WHEN marks >= 27.5 THEN 10
            ELSE ROUND((marks::numeric / 4), 2)
       END AS calculated_reward,
       reward_credited
FROM public.tests
ORDER BY test_date;
