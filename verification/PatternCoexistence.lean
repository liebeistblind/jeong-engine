import Std
/-- Narrow modeled relation, not a classical authority or outcome proof. -/
def proposedPrimary (principal : Bool) (secondaries : Nat) (allGenerated anyControl : Bool) : Bool :=
  principal && decide (secondaries > 0) && allGenerated && !anyControl
theorem noPrincipalNoPrimary (n : Nat) (g c : Bool) : proposedPrimary false n g c = false := by simp [proposedPrimary]
theorem noSecondaryNoRelativePrimary (p g c : Bool) : proposedPrimary p 0 g c = false := by simp [proposedPrimary]
theorem controlBlocksProposal (p : Bool) (n : Nat) (g : Bool) : proposedPrimary p n g true = false := by simp [proposedPrimary]
theorem generationRequired (p : Bool) (n : Nat) (c : Bool) : proposedPrimary p n false c = false := by simp [proposedPrimary]
theorem supportedLocalProposal : proposedPrimary true 1 true false = true := by decide
