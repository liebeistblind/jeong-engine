import Std
/-- Hypothetical non-occupied source and target, not actual efficacy. -/
def reserved (sourceFree targetFree external sourceRoot targetRoot : Bool) : Bool :=
  sourceFree && targetFree && (!external || (sourceRoot && targetRoot))
theorem requiresBothVisible (a b e x y : Bool) :
    reserved a b e x y = true → a = true ∧ b = true := by
  cases a <;> cases b <;> cases e <;> cases x <;> cases y <;> decide
theorem selectedRootRequirementCannotCreateSupport (a b x y : Bool) :
    reserved a b true x y = true → reserved a b false x y = true := by
  cases a <;> cases b <;> cases x <;> cases y <;> decide
theorem rootRequirementNeedsBoth (a b x y : Bool) :
    reserved a b true x y = true → x = true ∧ y = true := by
  cases a <;> cases b <;> cases x <;> cases y <;> decide
theorem visibleAllocationCannotBeTreatedFree (b e x y : Bool) :
    reserved false b e x y = false := by simp [reserved]
theorem separateAssignmentsCannotJoin :
    (reserved true false false true true || reserved false true false true true) = false := by decide
