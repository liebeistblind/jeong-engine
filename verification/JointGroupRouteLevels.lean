-- Route masks represent checked timing levels, not weights or votes.
-- A physical level can provide its sign to multiple structure requirements.
def supplies (levels : List Nat) (mask sign : Nat) : Bool :=
  (levels.zipIdx).any (fun (v,i) => mask.testBit i && v == sign)
def requiredCovered (levels : List Nat) (mask : Nat) (needs : List Nat) : Bool :=
  needs.all (fun s => supplies levels mask s)
theorem samePhysicalSupply (levels : List Nat) (a b : List Nat) (m : Nat) :
    requiredCovered levels m (a ++ b) = (requiredCovered levels m a && requiredCovered levels m b) := by
  simp [requiredCovered, List.all_append]
def needed (m : Nat) : List Nat := (List.range 4).filter (m.testBit ·)
def checked (levels : List Nat) (m : Nat) : Bool :=
  (levels.zipIdx).all (fun (v,i) => !m.testBit i || v < 4)
def properSubset (a b : Nat) : Bool := a != b && (a &&& b) == a
def exactMinima (levels : List Nat) (a b : Nat) : List Nat :=
  let valid := (List.range 16).filter (fun m => checked levels m && requiredCovered levels m (needed a ++ needed b))
  valid.filter (fun m => !(valid.any (fun n => properSubset n m)))
def encode (xs : List Nat) : Nat := xs.foldl (fun n x => n + 2^x) 0
example : exactMinima [1,0,1,4] 2 2 = [1,4] := by decide
example : exactMinima [1,0,2,4] 3 6 = [7] := by decide
example : exactMinima [1,1,4,4] 1 2 = [] := by decide
def main : IO Unit := do
  for a in [:5] do
    for b in [:5] do
      for c in [:5] do
        for d in [:5] do
          for x in [:15] do
            for y in [:15] do
              IO.println s!"{a} {b} {c} {d} {x} {y} {encode (exactMinima [a,b,c,d] x y)}"
