-- Independent weighted interval enumeration: no streaming run recurrence.
def weights : List Nat := [1,3,2,4]
def on (paths : List Nat) (i : Nat) : Bool := paths.all (fun m => m.testBit i)
def covered (paths : List Nat) : Nat :=
 ((List.range 4).map (fun i => if on paths i then weights[i]! else 0)).foldl (· + ·) 0
def runCandidates (paths : List Nat) : List Nat :=
 (List.range 4).flatMap (fun a =>
  (List.range (4-a)).map (fun d =>
   let indices := (List.range (d+1)).map (a+·)
   if indices.all (on paths) then (indices.map (fun i => weights[i]!)).foldl (· + ·) 0 else 0))
def longest (paths : List Nat) : Nat := (runCandidates paths).foldl max 0
def main : IO Unit := do
 for a in [:16] do
  for b in [:16] do
   for c in [:16] do
    IO.println s!"{a} {b} {c} {covered [a,b,c]} {longest [a,b,c]}"
