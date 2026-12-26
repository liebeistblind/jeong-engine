-- Each fixed slice has a constant full-run baseline and at most one
-- attached varying run. When both neighboring states are on they join.
structure Run where
  old : Bool
  incoming : Bool
  duration : Int
  left : Int
  right : Int
  baseline : Int
def contains (b : Int × Int) (x : Int) : Prop := b.1 ≤ x ∧ x ≤ b.2
def longest (r : Run) (x : Int) : Int :=
  max r.baseline (if r.old && r.incoming then r.left+r.duration+r.right else
    if r.old then r.left+x else if r.incoming then r.right+r.duration-x else 0)
def narrow (b : Int × Int) (r : Run) (minimum : Int) : Int × Int :=
  if minimum ≤ r.baseline then b
  else if r.old && r.incoming then
    if minimum ≤ r.left+r.duration+r.right then b else (b.1,-1)
  else if r.old then (max b.1 (minimum-r.left), b.2)
  else if r.incoming then (b.1,min b.2 (r.duration+r.right-minimum))
  else (b.1,-1)
theorem narrowCorrect (b : Int × Int) (r : Run) (m x : Int) (hx : 0 ≤ x) (hb : 0 ≤ r.baseline) :
  contains (narrow b r m) x ↔ contains b x ∧ m ≤ longest r x := by
  rcases r with ⟨o,n,d,l,h,z⟩
  cases o <;> cases n <;> simp [narrow,longest,contains,Int.max_def,Int.min_def] at *
  all_goals split <;> simp_all
  all_goals (try split) <;> (try simp_all)
  all_goals (try split) <;> (try simp_all)
  all_goals (try split) <;> (try simp_all) <;> omega

def main : IO Unit := do
 for old in [false,true] do
  for inc in [false,true] do
   for d in [1,2,4] do
    for left in [:4] do
     for right in [:4] do
      for baseline in [:5] do
       for minimum in [:10] do
        let r : Run := ⟨old,inc,d,Int.ofNat left,Int.ofNat right,Int.ofNat baseline⟩
        let narrowed := narrow (0,d) r (Int.ofNat minimum)
        IO.println s!"{old} {inc} {d} {left} {right} {baseline} {minimum} {narrowed.1} {narrowed.2}"
