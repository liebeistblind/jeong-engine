-- A route token denotes one exact source/sign assignment in an occupied slice.
def everyCovered (windows : List (List Nat)) : Bool :=
  windows.all (fun routes => !routes.isEmpty)
def routeThroughout (route : Nat) (windows : List (List Nat)) : Bool :=
  windows.all (fun routes => routes.contains route)
def commonRoutes (windows : List (List Nat)) : List Nat :=
  match windows with
  | [] => []
  | first :: rest => first.filter (fun route => routeThroughout route rest)

theorem fixedRouteImpliesCoverage (route : Nat) (windows : List (List Nat)) :
    routeThroughout route windows = true → everyCovered windows = true := by
  induction windows with
  | nil => simp [routeThroughout, everyCovered]
  | cons first rest ih =>
      simp [routeThroughout, everyCovered] at *
      intro has restCovered
      constructor
      · intro empty
        subst first
        simp at has
      · exact ih restCovered

theorem continuousMembershipNotFixedRoute :
    everyCovered [[0, 1], [0, 2], [2]] = true ∧
    commonRoutes [[0, 1], [0, 2], [2]] = [] := by
  decide

-- A new alternate route may omit a source that all earlier routes required.
def requiredForEveryRoute (level : Nat) (routes : List (List Nat)) : Bool :=
  !routes.isEmpty && routes.all (fun route => route.contains level)
theorem alternateCanRemoveNecessity :
    requiredForEveryRoute 2 [[0, 2], [1, 2]] = true ∧
    requiredForEveryRoute 2 [[0, 2], [1, 2], [0, 3], [1, 3]] = false := by
  decide

-- Every slice has one mutually exclusive level-state label; never sum an
-- alternative route's elapsed time as a second visit of the same interval.
def duration (kind : Fin 8) (slices : List (Fin 8 × Nat)) : Nat :=
  match slices with
  | [] => 0
  | (state, elapsed) :: rest => (if state = kind then elapsed else 0) + duration kind rest
def total (slices : List (Fin 8 × Nat)) : Nat :=
  match slices with
  | [] => 0
  | (_, elapsed) :: rest => elapsed + total rest
def partitionDuration (slices : List (Fin 8 × Nat)) : Nat :=
  duration 0 slices + duration 1 slices + duration 2 slices + duration 3 slices +
  duration 4 slices + duration 5 slices + duration 6 slices + duration 7 slices

theorem partitionDurationExact (slices : List (Fin 8 × Nat)) :
    partitionDuration slices = total slices := by
  induction slices with
  | nil => decide
  | cons pair rest ih =>
      obtain ⟨label, elapsed⟩ := pair
      have h : label = 0 ∨ label = 1 ∨ label = 2 ∨ label = 3 ∨
               label = 4 ∨ label = 5 ∨ label = 6 ∨ label = 7 := by
        omega
      rcases h with h|h|h|h|h|h|h|h
      all_goals subst label
      all_goals simp [partitionDuration, duration, total] at *
      all_goals omega

def main : IO Unit := do
  let paths : List (List Nat) := [[0, 1], [0, 2], [2]]
  IO.println (toString (everyCovered paths) ++ " " ++ toString (commonRoutes paths).length)
  let exact : List (Fin 8 × Nat) := [(0,4807101),(2,2392899),(0,7200000)]
  IO.println (toString (partitionDuration exact) ++ " " ++ toString (total exact))
