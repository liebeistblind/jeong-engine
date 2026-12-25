def absentGroupState (unfilled unknown : Nat) : String :=
  if unknown = 0 then "checked-absent"
  else if unfilled > unknown then "bounded-absent" else "withheld"

-- Every unresolved physical position supplies at most one missing distinct sign.
theorem notEnough (missing slots filled : Nat) (h : slots < missing) (hf : filled ≤ slots) : filled < missing :=
  Nat.lt_of_le_of_lt hf h

def main : IO Unit := do
  for m in [1,2,3] do
    for u in List.range 9 do
      IO.println (toString m ++ " " ++ toString u ++ " " ++ absentGroupState m u)
