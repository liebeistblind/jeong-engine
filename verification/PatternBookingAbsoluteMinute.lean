import Std
/-- An offset in a fixed birth minute is absolute only relative to its
checked origin. A distinct origin must not be substituted. -/
theorem durationPreserved (origin a b : Nat) (h : a ≤ b) :
    (origin+b)-(origin+a)=b-a := by omega
theorem anchorEquality (originA originB a : Nat)
    (h : originA+a=originB+a) : originA=originB := by omega
theorem absolutePartition (origin a b c : Nat) (h₁ : a ≤ b) (h₂ : b ≤ c) :
    ((origin+b)-(origin+a))+((origin+c)-(origin+b))=(origin+c)-(origin+a) := by omega
theorem minutePartition (origin k : Nat) (h : k ≤ 60000) :
    ((origin+k)-origin)+((origin+60000)-(origin+k))=60000 := by omega
theorem distinctFoldAnchors (origin offset : Nat) :
    origin+offset < origin+3600000+offset := by omega
