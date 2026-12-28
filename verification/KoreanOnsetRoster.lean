import Std
namespace KoreanOnsetRoster
def phases : List Nat := [0,0,1,1,1,1,2,2,2,3,3,4,3,3,3,0,1,2,4]
def onsetIndex (n : Nat) := n / 588
theorem modern_syllable_count : 19 * 21 * 28 = 11172 := by decide
theorem onset_in_bounds (n : Nat) (h : n < 11172) : onsetIndex n < 19 := by
  unfold onsetIndex
  omega
theorem phase_roster_complete : phases.length = 19 := by decide
theorem all_five_phases : (List.range 5).all (fun p => phases.contains p) = true := by decide
theorem each_onset_fixed_across_medial_final (i v t : Nat) (hv : v < 21) (ht : t < 28) :
    onsetIndex (i * 588 + v * 28 + t) = i := by
  unfold onsetIndex
  omega
end KoreanOnsetRoster
