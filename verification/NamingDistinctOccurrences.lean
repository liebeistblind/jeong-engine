-- Independent brute force: either skip a requested occurrence or consume
-- an available compatible name occurrence exactly once.
def compatible (need choice : Nat) : Bool := (need &&& choice) != 0
def bestMatch : List Nat → List Nat → Nat
 | [], _ => 0
 | n::ns, choices =>
   (List.range choices.length).foldl (fun best i =>
      if compatible n (choices[i]?.getD 0)
      then max best (1 + bestMatch ns (choices.eraseIdx i))
      else best) (bestMatch ns choices)

-- The empty demand and the single ambiguous entry cannot give two matches.
theorem emptyDemand (options : List Nat) : bestMatch [] options = 0 := rfl
example : bestMatch [1,2] [3] = 1 := by decide
example : bestMatch [1,2] [3,1] = 2 := by decide
example : bestMatch [1,1,2] [1,3,2] = 3 := by decide
def main : IO Unit := do
 for a in [1,2,4] do
  for b in [1,2,4] do
   for c in [1,2,4] do
    for x in [:8] do
     for y in [:8] do
      for z in [:8] do
       IO.println s!"{a} {b} {c} {x} {y} {z} {bestMatch [a,b,c] [x,y,z]}"
