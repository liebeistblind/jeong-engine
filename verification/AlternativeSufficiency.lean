def singleMissing (a b : Bool) : Bool := a || b

def twoMissing (a b c : Bool) : Bool := (a || b) && c

theorem independentSubstitutes :
    singleMissing true false = true ∧ singleMissing false true = true ∧ singleMissing false false = false := by
  decide

theorem requiredDistinctSource (a b : Bool) : twoMissing a b false = false := by
  cases a <;> cases b <;> decide

theorem jointAlternative (a b : Bool) : twoMissing a b true = singleMissing a b := by
  cases a <;> cases b <;> decide

theorem neitherSubstituteNecessary :
    twoMissing true false true = true ∧ twoMissing false true true = true := by
  decide

def main : IO Unit := do
  for a in [false,true] do
    for b in [false,true] do
      IO.println (toString a ++ " " ++ toString b ++ " " ++ toString (singleMissing a b))
      for c in [false,true] do
        IO.println (toString a ++ " " ++ toString b ++ " " ++ toString c ++ " " ++ toString (twoMissing a b c))
