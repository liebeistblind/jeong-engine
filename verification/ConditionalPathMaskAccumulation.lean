-- Direct chronological mask accumulation preserves exact observed slice membership.
-- The same physical path cannot gain elapsed time by repetition of an identity.
def pathMask : List Nat → Nat
 | [] => 0
 | i::xs => (2^i) ||| pathMask xs
theorem pathMaskMembership (xs : List Nat) (i : Nat) : (pathMask xs).testBit i = decide (i ∈ xs) := by
 induction xs with
 | nil => simp [pathMask]
 | cons j js ih => simp [pathMask,Nat.testBit_or,Nat.testBit_two_pow,ih,List.mem_cons,eq_comm]
def accumulated (initial : Nat) (xs : List Nat) : Nat := xs.foldl (fun acc i => acc ||| 2^i) initial
theorem accumulatedMembership (initial : Nat) (xs : List Nat) (i : Nat) :
 (accumulated initial xs).testBit i = (initial.testBit i || decide (i ∈ xs)) := by
 induction xs generalizing initial with
 | nil => simp [accumulated]
 | cons j js ih =>
   change (accumulated (initial ||| 2^j) js).testBit i = (initial.testBit i || decide (i ∈ j::js))
   rw [ih]
   simp [Nat.testBit_or,Nat.testBit_two_pow,List.mem_cons,eq_comm,Bool.or_assoc]
theorem accumulationMatchesMembership (xs : List Nat) (i : Nat) :
 (accumulated 0 xs).testBit i = (pathMask xs).testBit i := by
 rw [accumulatedMembership,pathMaskMembership]
 simp
def main : IO Unit := do
 for a in [:8] do
  for b in [:8] do
   for c in [:8] do
    IO.println s!"{a} {b} {c} {accumulated 0 [a,b,c]}"
