-- Bounded partition union and coverage contract, not predictive validity.
def hasCut (m k : Nat) : Bool := m<8 && m.testBit (k-1)
def mergedCuts (a b c : Nat) := ([1,2,3] : List Nat).filter fun k=>hasCut a k || hasCut b k || hasCut c k
def coverage (m : Nat) : Nat := if m<8 then 4 else 0
theorem missingClockNoCoverage : coverage 8=0 := by decide
theorem checkedClockFullCoverage : coverage 7=4 := by decide
theorem mergingDoesNotDuplicateBoundary : mergedCuts 3 3 3=[1,2] := by decide
def main : IO Unit := do
 for a in [:8] do
  for b in [:9] do
   for c in [:9] do
    let cuts:=mergedCuts a b c
    let mask:=cuts.foldl (fun m k=>m+2^(k-1)) 0
    IO.println s!"{a} {b} {c} {mask} {coverage b} {coverage c}"
