/- A proposed symbolic climate model, not a factual measurement.
   The formal contract retains both coordinates and the distinction between
   an unknown witness and a checked contribution of zero. -/
namespace JeongClimateVector
abbrev Vector := Int × Int

def distance (v : Vector) : Nat := v.1.natAbs + v.2.natAbs

def band (v : Vector) : Nat :=
  if distance v ≤ 6 then 0 else if distance v ≤ 12 then 1 else 2

def add (a b : Vector) : Vector := (a.1 + b.1, a.2 + b.2)

def confirmedVector (season : Option Vector) (slots : List (Option Vector)) : Option Vector :=
  match season with
  | none => none
  | some v => slots.foldl (fun current slot =>
    match current, slot with
    | some a, some b => some (add a b)
    | _, _ => none) (some v)

theorem equal_distance_not_equal_vector :
 (distance (2,-4) = distance (5,-1)) ∧ ((2,-4) : Vector) ≠ (5,-1) := by decide

theorem warm_and_cold_are_distinct :
 distance (2,0) = distance (-2,0) ∧ ((2,0) : Vector) ≠ (-2,0) := by decide

theorem missing_season_has_no_total (slots : List (Option Vector)) :
 confirmedVector none slots = none := by rfl

theorem missing_slot_is_not_zero :
  confirmedVector (some (2,-2)) [none] ≠ confirmedVector (some (2,-2)) [some (0,0)] := by decide

theorem boundary_band : band (3,-3)=0 ∧ band (4,-3)=1 ∧ band (6,-6)=1 ∧ band (7,-6)=2 := by decide

theorem add_comm (a b : Vector) : add a b = add b a := by
  simp [add, Int.add_comm]

theorem missing_accumulator_absorbs (slots : List (Option Vector)) :
 slots.foldl (fun current slot =>
    match current, slot with
    | some a, some b => some (add a b)
    | _, _ => none) (none : Option Vector) = none := by
  induction slots with
  | nil => rfl
  | cons x xs ih => simpa [List.foldl_cons] using ih

end JeongClimateVector

def main : IO Unit := do
  for t in List.range 21 do
    for m in List.range 21 do
      let v : JeongClimateVector.Vector := (Int.ofNat t - 10, Int.ofNat m - 10)
      IO.println s!"{v.1},{v.2},{JeongClimateVector.distance v},{JeongClimateVector.band v}"
