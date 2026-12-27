-- Independent explicit assignments. Each occurrence selects just one allowed
-- phase; neutral choices supply none. No deficiency formula is used here.
def phases : List Nat := [1,2,4,8,16]
def choices (m : Nat) : List Nat :=
 let allowed := phases.filter (fun b => (b &&& m) != 0)
 if allowed.isEmpty then [0] else allowed
def assignments : List Nat → List (List Nat)
 | [] => [[]]
 | m::ms => (choices m).flatMap fun v => (assignments ms).map (v :: ·)
def matched (need supply : List Nat) : Nat :=
 (phases.map fun b => min (need.count b) (supply.count b)).foldl (· + ·) 0
def bounds (need masks : List Nat) : Nat × Nat :=
 let scores := (assignments masks).map (matched need)
 (scores.foldl min need.length, scores.foldl max 0)
example : bounds [1,2,4] [3,4] = (2,2) := by decide
example : bounds [8,8,8,4,16] [4,24,16] = (2,3) := by decide
def main : IO Unit := do
 for a in phases do
  for b in phases do
   for x in [:32] do
    for y in [:32] do
     let (lo,hi) := bounds [a,b] [x,y]
     IO.println s!"2 {a} {b} {x} {y} {lo} {hi}"
 for a in [1,2,4] do
  for b in [1,2,4] do
   for c in [1,2,4] do
    for x in [:8] do
     for y in [:8] do
      for z in [:8] do
       let (lo,hi) := bounds [a,b,c] [x,y,z]
       IO.println s!"3 {a} {b} {c} {x} {y} {z} {lo} {hi}"
