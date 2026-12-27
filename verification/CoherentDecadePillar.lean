-- Independent legal-pillar existence oracle. One person, one instant.
inductive Axis where | stem | branch deriving DecidableEq
structure Demand where
 axis : Axis
 sign : Nat
def legal (s b : Nat) : Bool := s<10 && b<12 && s%2==b%2
def honors (s b : Nat) (d : Demand) : Bool :=
 match d.axis with | .stem => s==d.sign | .branch => b==d.sign
def existsPillar (ds : List Demand) : Bool :=
 (List.range 10).any (fun s => (List.range 12).any (fun b => legal s b && ds.all (honors s b)))
theorem noTwoStems (s b x y : Nat) (h : x ≠ y) :
 ¬ (honors s b ⟨.stem,x⟩ = true ∧ honors s b ⟨.stem,y⟩ = true) := by
 simp [honors]; omega
theorem noTwoBranches (s b x y : Nat) (h : x ≠ y) :
 ¬ (honors s b ⟨.branch,x⟩ = true ∧ honors s b ⟨.branch,y⟩ = true) := by
 simp [honors]; omega
def demand (i : Nat) : Demand := if i<10 then ⟨.stem,i⟩ else ⟨.branch,i-10⟩
def main : IO Unit := do
 for a in [:22] do
  for b in [:22] do
   for c in [:22] do
    IO.println s!"{a} {b} {c} {if existsPillar [demand a,demand b,demand c] then 1 else 0}"
