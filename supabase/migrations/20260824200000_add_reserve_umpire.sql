-- Add reserve_umpire column to matches (same pattern as umpire_1, umpire_2, third_umpire, referee)
alter table matches add column if not exists reserve_umpire text;
