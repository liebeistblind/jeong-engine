-- Finite model identity is preserved across bookings. Excluding one booking
-- means applying all other predicates, not removing a chosen birth offset.
def otherAccepts (pre post : List (Nat → Bool)) (i : Nat) : Bool :=
  (pre ++ post).all (fun f => f i)
theorem leaveOneOutMembership (pre post : List (Nat → Bool)) (own : Nat → Bool) (i : Nat) :
    (pre ++ own :: post).all (fun f => f i) =
    (otherAccepts pre post i && own i) := by
  simp [otherAccepts, List.all_append, Bool.and_comm, Bool.and_left_comm]
def modelCount : Nat := 5
def otherOffsets (rows : List Nat) (omitted : Nat) : List Nat :=
  (List.range modelCount).filter fun i =>
    (rows.zipIdx).all (fun (m,j) => j == omitted || m.testBit i)
def ownDuration (slot i : Nat) : Nat :=
  if slot == 0 then min 7 (i * 3)
  else if slot == 1 then 8 - min 8 (i * 2)
  else if i % 2 == 0 then i + 1 else 7 - i
def ownContinuous (slot i : Nat) : Nat :=
  ownDuration slot i - (if slot == 2 && i % 2 == 1 then 1 else 0)
def range (xs : List Nat) : Nat × Nat :=
  (xs.foldl min (xs.headD 0), xs.foldl max 0)
def otherBounds (rows : List Nat) (omitted : Nat) : Option (Nat × Nat × Nat × Nat) :=
  let offsets := otherOffsets rows omitted
  if offsets.isEmpty then none else
  let a := range (offsets.map (ownDuration omitted))
  let b := range (offsets.map (ownContinuous omitted))
  some (a.1,a.2,b.1,b.2)
example : otherBounds [1,16,31] 2 = none := by decide
example : otherBounds [1,16,31] 0 = some (7,7,7,7) := by decide
example : otherBounds [1,16,31] 1 = some (8,8,8,8) := by decide
def main : IO Unit := do
  for a in [:32] do
    for b in [:32] do
      for c in [:32] do
        for j in [:3] do
          match otherBounds [a,b,c] j with
          | none => IO.println s!"{a} {b} {c} {j} -1 -1 -1 -1"
          | some (lo,hi,lrun,hrun) => IO.println s!"{a} {b} {c} {j} {lo} {hi} {lrun} {hrun}"
