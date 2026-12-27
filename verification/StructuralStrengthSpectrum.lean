/- Proposed structural spectrum. These are arithmetic and witness separation
   properties; no empirical outcome or classical numeric doctrine is proved. -/
namespace JeongStructuralStrength
def grade (n : Int) : Nat :=
 if n ≥ 198 then 4 else if n ≥ 66 then 3 else if n ≥ 0 then 2 else if n > -198 then 1 else 0
def middleBand (n : Int) : Bool := decide (-66 < n ∧ n < 66)
def gradeWithSeason (_season : Nat) (n : Int) := grade n

theorem bounded_components (b1 b2 b3 b4 s1 s2 s3 : Int)
 (hb1 : -60 ≤ b1 ∧ b1 ≤ 60) (hb2 : -60 ≤ b2 ∧ b2 ≤ 60)
 (hb3 : -60 ≤ b3 ∧ b3 ≤ 60) (hb4 : -60 ≤ b4 ∧ b4 ≤ 60)
 (hs1 : -30 ≤ s1 ∧ s1 ≤ 30) (hs2 : -30 ≤ s2 ∧ s2 ≤ 30)
 (hs3 : -30 ≤ s3 ∧ s3 ≤ 30) :
 -330 ≤ b1+b2+b3+b4+s1+s2+s3 ∧ b1+b2+b3+b4+s1+s2+s3 ≤ 330 := by omega

theorem grade_monotone (a b : Int) (h : a ≤ b) : grade a ≤ grade b := by
 unfold grade
 repeat' first | omega | split

theorem season_separate (a b : Nat) (n : Int) : gradeWithSeason a n = gradeWithSeason b n := by rfl

def normalized (weights : List Nat) : Nat :=
 (weights.map (fun w => 60*w / weights.sum)).sum
theorem normalized_branch_weight :
 normalized [3] = 60 ∧ normalized [1,3] = 60 ∧ normalized [2,3] = 60 ∧ normalized [1,2,3] = 60 := by decide

theorem boundary_grades : grade (-198)=0 ∧ grade (-197)=1 ∧ grade (-1)=1 ∧ grade 0=2 ∧ grade 65=2 ∧ grade 66=3 ∧ grade 197=3 ∧ grade 198=4 := by decide
end JeongStructuralStrength

def main : IO Unit := do
 for i in List.range 661 do
  let n : Int := Int.ofNat i - 330
  IO.println s!"{n},{JeongStructuralStrength.grade n},{if JeongStructuralStrength.middleBand n then 1 else 0}"
