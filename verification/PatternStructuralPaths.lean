import Std
/-- A finite phase-relationship model does not establish traditional pattern validity. -/
def step (a b : Fin 5) : Nat := (b.val + 5 - a.val) % 5
def generates (a b : Fin 5) : Bool := step a b == 1
def controls (a b : Fin 5) : Bool := step a b == 2
theorem generatingBridgeControlsEndpoint : ∀ a b c : Fin 5,
    generates a b = true → generates b c = true → controls a c = true := by decide
theorem controllingNeverGeneratesSameTarget : ∀ a b : Fin 5,
    controls a b = true → generates a b = false := by decide
theorem controllerDistinctFromTarget : ∀ a b : Fin 5, controls a b = true → a ≠ b := by decide
theorem bridgeDistinct : ∀ a b c : Fin 5,
    generates a b = true → generates b c = true → a ≠ b ∧ b ≠ c ∧ a ≠ c := by decide
theorem counterControllerDistinct : ∀ a b c : Fin 5,
    controls a b = true → controls b c = true → a ≠ b ∧ b ≠ c ∧ a ≠ c := by decide
/-- Joint evidence must use one retained chart, never one chart for each operand. -/
def joint (a b : Bool) : Bool := a && b
theorem splitCoverageCannotCombine :
    joint true false = false ∧ joint false true = false := by decide
theorem jointRequiresBoth : ∀ a b : Bool, joint a b = true ↔ a = true ∧ b = true := by decide
