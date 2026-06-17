# Cardio Engine MVP Scope

## Positioning

Cardio Engine helps adults execute Zone 2 and HIIT training with minimal decision-making. The first public version targets iPhone users who wear Apple Watch.

## Keep

- User profile and heart-rate zone calculation
- 12-week training plan generation
- Zone 2 and HIIT execution modes
- Apple Watch as the only heart-rate hardware source
- Apple Health / HealthKit as the iOS data bridge
- Local SQLite storage
- Weekly cardio trend, Zone 2 time, HIIT count, estimated VO2 Max
- Short education cards

## Cut From MVP

- Garmin Connect
- Whoop
- Bluetooth heart-rate straps
- Wear OS
- Android wearable integrations
- Multi-device management
- Cloud sync
- Social features
- Nutrition features
- AI chat coach
- Video course library

## Apple Watch Integration Path

The app keeps the business layer Apple Watch only. During Expo development, the training screen uses the Apple Watch provider in development mock mode.

Production iOS integration should add:

- HealthKit entitlement
- Apple Health authorization screen
- Heart-rate reads from `HKQuantityTypeIdentifier.heartRate`
- Optional VO2 Max reads from Apple Health when present
- A development build or native iOS target, because Expo Go cannot access HealthKit directly

## MVP Success Criteria

- A user can create a profile.
- The app calculates Zone 1-5.
- The app generates a 12-week plan.
- The user can connect Apple Watch / Apple Health in the app flow.
- The user can start a Zone 2 or HIIT workout.
- The workout screen shows current heart rate, zone, elapsed time, calories, and pacing cue.
- The workout can be saved locally.
- Progress charts update from saved workouts.
