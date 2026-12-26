-- Independent finite enumeration: each non-neutral entry chooses exactly one
-- permitted bit; a neutral or unresolved entry contributes no explicit phase.
def options (mask : Nat) : List Nat :=
 let xs := [1, 2, 4].filter (fun bit => (bit &&& mask) != 0)
 if xs.isEmpty then [0] else xs
def assignments : List Nat → List (List Nat)
 | [] => [[]]
 | m::ms => (options m).flatMap fun bit => (assignments ms).map (bit :: ·)
def matchCount (needs supplied : List Nat) : Nat :=
 ([1, 2, 4].map fun bit =>
  min (needs.count bit) (supplied.count bit)).foldl (· + ·) 0
def bounds (needs masks : List Nat) : Nat × Nat :=
 let xs := (assignments masks).map (matchCount needs)
 (xs.foldl min needs.length, xs.foldl max 0)
example : bounds [1,2] [3,1] = (1,2) := by decide
example : bounds [1,2] [1,2,0] = (2,2) := by decide
def main : IO Unit := do
 for a in [1,2,4] do
  for b in [1,2,4] do
   for c in [1,2,4] do
    for x in [:8] do
     for y in [:8] do
      for z in [:8] do
       let (low, high) := bounds [a,b,c] [x,y,z]
       IO.println s!"{a} {b} {c} {x} {y} {z} {low} {high}"
