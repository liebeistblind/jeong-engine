import Std
namespace MultiAxisDirection
inductive S where
 | support | oppose | neutral | notDirectional | withheld
 deriving DecidableEq, Repr
inductive R where
 | opposed | joint | unresolved | notJoint
 deriving DecidableEq, Repr
def outcome (xs : List S) : R :=
 if xs.contains .oppose then .opposed
 else if xs.all (· == .support) then .joint
 else if xs.contains .withheld || xs.contains .notDirectional then .unresolved
 else .notJoint
theorem support_and_opposition : outcome [.support,.oppose] = .opposed := by decide
theorem withheld_is_not_negative : outcome [.support,.withheld] = .unresolved := by decide
theorem neutral_is_not_support : outcome [.support,.neutral] = .notJoint := by decide
theorem nondirectional_not_zero : outcome [.support,.notDirectional] = .unresolved := by decide
theorem actual_joint_requires_all : outcome [.support,.support,.support] = .joint := by decide
-- Two distinct possible charts can separately support individual axes
-- but neither one jointly supports the selected conditions.
def chartA : List S := [.support,.oppose]
def chartB : List S := [.oppose,.support]
theorem separate_is_not_joint :
 chartA[0]? = some .support ∧ chartB[1]? = some .support ∧
 outcome chartA ≠ .joint ∧ outcome chartB ≠ .joint := by decide
end MultiAxisDirection
