import Std
/-- Selected-owner support is conservative over every possible
counterpart; independent feature evidence must share the same offset. -/
def four (a b c d : Bool) : Bool := a && b && c && d
theorem allRequired (a b c d : Bool) :
    four a b c d = true ↔ a=true ∧ b=true ∧ c=true ∧ d=true := by simp [four,Bool.and_eq_true,and_assoc]
inductive S where | yes | no | pending deriving DecidableEq
def project (a b : S) : S := if a=b then a else .pending
def meet (a b : S) : S := if a=.no ∨ b=.no then .no else if a=.yes ∧ b=.yes then .yes else .pending
theorem otherCandidateDisagrees : meet .yes (project .yes .no) = .pending := by decide
theorem withheldDoesNotBecomeSupport : meet .yes (project .yes .pending) = .pending := by decide
theorem allPartnerCandidatesExcluded : meet .yes (project .no .no) = .no := by decide
theorem checkedOtherFeatureBlocks : meet .no (project .yes .no) = .no := by decide
