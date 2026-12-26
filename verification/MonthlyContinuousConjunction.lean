-- Independent oracle enumerates all contiguous index intervals rather than
-- accumulating a running duration. All time weights describe actual elapsed
-- slices in one candidate, and all selected masks must cover each slice.
def weights : List Nat := [2,5,7,11]
def validSlice (ms : List Nat) (i : Nat) : Bool := ms.all (fun m => m.testBit i)
def occupied (ms : List Nat) : Nat :=
 (List.range weights.length).foldl (fun sum i => if validSlice ms i then sum + weights[i]! else sum) 0
def longest (ms : List Nat) : Nat :=
 (List.range weights.length).foldl (fun best i =>
   (List.range (weights.length+1-i)).foldl (fun b n =>
    let ids := (List.range n).map (i+·)
    if ids.all (validSlice ms) then max b (ids.foldl (fun sum j => sum+weights[j]!) 0) else b) best) 0
example : occupied [13,15] = 20 := by decide
example : longest [13,15] = 18 := by decide
def main : IO Unit := do
 for a in [:16] do
  for b in [:16] do
   for c in [:16] do
    IO.println s!"{a} {b} {c} {occupied [a,b,c]} {longest [a,b,c]} {longest [a]} {longest [b]} {longest [c]}"
