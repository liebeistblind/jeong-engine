/- Conditional contact sensitivity, independent arithmetic and set counting.
   No theorem asserts that a contact actually damages a root or suppresses a stem. -/
namespace JeongConditionalClimate
abbrev BranchPosition := Fin 4
abbrev HiddenSlot := Fin 12
def branchOf (h : HiddenSlot) : BranchPosition :=
 ⟨h.val / 3, by omega⟩
def contacted (events : List BranchPosition) (h : HiddenSlot) : Bool :=
 events.contains (branchOf h)
def retained (events : List BranchPosition) (h : HiddenSlot) : Bool :=
 !(contacted events h)
theorem split_count (events : List BranchPosition) (roots : List HiddenSlot) :
 (roots.filter (contacted events)).length + (roots.filter (retained events)).length = roots.length := by
 induction roots with
 | nil => rfl
 | cons x xs ih =>
   simp [List.filter_cons, retained] at *
   cases h : contacted events x <;> simp_all <;> omega

theorem duplicated_contact_same (events : List BranchPosition) (h : HiddenSlot) :
 contacted (events ++ events) h = contacted events h := by
 simp [contacted]

abbrev Vector := Int × Int
def after (before unit : Vector) (blocked : Bool) : Vector :=
 if blocked then (before.1-unit.1,before.2-unit.2) else before
theorem one_physical_unit_removed_once (before unit : Vector) (contact : Bool) :
 after before unit (contact || contact) = after before unit contact := by
 cases contact <;> rfl

theorem unchanged_if_not_contacted (before unit : Vector) :
 after before unit false = before := by rfl
end JeongConditionalClimate

def main : IO Unit := do
 for h in List.finRange 12 do
  for a in List.finRange 4 do
   for b in List.finRange 4 do
    IO.println s!"{h.val},{a.val},{b.val},{if JeongConditionalClimate.contacted [a,b] h then 1 else 0}"
