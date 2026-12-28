import Std
namespace MultiAxisProfile
-- A row is a whole chart, its Boolean cells are complete joint checks
-- under distinct fixed weighting profiles.
def anyJoint (row : List Bool) : Bool := row.any id
def allJoint (row : List Bool) : Bool := row.all id
theorem actual_all_implies_any (row : List Bool) (h : row ≠ []) :
 allJoint row = true → anyJoint row = true := by
 cases row with
 | nil => contradiction
 | cons a rest =>
  cases a <;> simp [allJoint, anyJoint, List.all, List.any]
def chartA : List Bool := [true,false,false]
def chartB : List Bool := [false,true,false]
theorem separately_supported_profiles_not_common :
 anyJoint chartA = true ∧ anyJoint chartB = true ∧
 allJoint chartA = false ∧ allJoint chartB = false := by decide
def sharedProfile (a b : List Bool) : Bool :=
 (List.zip a b).any (fun x => x.1 && x.2)
theorem chart_specific_choices_not_fixed_profile :
 sharedProfile chartA chartB = false := by decide
theorem variation_retained :
 anyJoint [true,true,false] = true ∧ allJoint [true,true,false] = false := by decide
theorem fully_joint :
 allJoint [true,true,true] = true ∧ anyJoint [true,true,true] = true := by decide
end MultiAxisProfile
