-- Proof: duration in a fixed calendar slice depends on the moving
-- Daeun transition position via a slope -1, 0 or +1.
structure Constraint where
  old : Bool
  incoming : Bool
  initial : Int
  minimum : Int
def inRange (b : Int × Int) (x : Int) : Prop := b.1 ≤ x ∧ x ≤ b.2
def meets (r : Constraint) (x : Int) : Prop :=
  r.minimum ≤ r.initial + (if r.old then x else 0) - (if r.incoming then x else 0)
def tighten (b : Int × Int) (r : Constraint) : Int × Int :=
  if r.old && !r.incoming then
    (max b.1 (r.minimum - r.initial), b.2)
  else if !r.old && r.incoming then
    (b.1, min b.2 (r.initial - r.minimum))
  else if r.initial < r.minimum then (b.1, -1) else b

theorem tightenCorrect (b : Int × Int) (r : Constraint) (x : Int) (hx : 0 ≤ x) :
  inRange (tighten b r) x ↔ inRange b x ∧ meets r x := by
  rcases r with ⟨o,n,i,m⟩
  cases o <;> cases n <;> simp [tighten,inRange,meets]
  · split <;> simp_all <;> omega
  · omega
  · omega
  · split <;> simp_all <;> omega

def allMeet (rs : List Constraint) (x : Int) : Prop :=
  match rs with
  | [] => True
  | r::tail => meets r x ∧ allMeet tail x
def intersect (b : Int × Int) (rs : List Constraint) : Int × Int :=
  match rs with
  | [] => b
  | r::tail => intersect (tighten b r) tail

theorem intersectCorrect (b : Int × Int) (rs : List Constraint) (x : Int) (hx : 0 ≤ x) :
  inRange (intersect b rs) x ↔ inRange b x ∧ allMeet rs x := by
  induction rs generalizing b with
  | nil => simp [intersect,allMeet]
  | cons r rs ih =>
    simp only [intersect,allMeet]
    rw [ih,tightenCorrect b r x hx]
    exact and_assoc

-- Two consecutive inclusive integer ranges can be merged if they meet or
-- are adjacent; no infeasible point is introduced.
theorem adjacentMerge (a b c d x : Int) (_ha : a ≤ b) (_hb : c ≤ d)
  (order : a ≤ c) (touch : c ≤ b + 1) :
  (a ≤ x ∧ x ≤ b) ∨ (c ≤ x ∧ x ≤ d) ↔ a ≤ x ∧ x ≤ max b d := by
  omega

def main : IO Unit := do
  for l in [:4] do
   for u in [:6] do
    for o in [false,true] do
     for n in [false,true] do
      for i in [:7] do
       for m in [:7] do
        let b := (Int.ofNat l, Int.ofNat u)
        let r : Constraint := ⟨o,n,Int.ofNat i,Int.ofNat m⟩
        let c := tighten b r
        IO.println s!"{l} {u} {o} {n} {i} {m} {c.1} {c.2}"
