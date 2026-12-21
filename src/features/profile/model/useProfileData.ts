import { useQuery } from '@/shared/api'
import { profileService } from './profileService'

/** Keys the profile screens read under; a change asks again with `retry()`. */
export const profileKeys = {
  profile: 'profile:me',
  houses: 'profile:houses',
  twoStep: 'security:two-step',
  devices: 'security:devices',
  activity: 'security:activity',
  newSignIn: 'security:new-sign-in',
} as const

export const useProfile = () =>
  useQuery(profileKeys.profile, (signal) => profileService().getProfile(signal))

export const useHouses = () =>
  useQuery(profileKeys.houses, (signal) => profileService().listHouses(signal))

export const useTwoStep = () =>
  useQuery(profileKeys.twoStep, (signal) => profileService().getTwoStep(signal))

export const useDevices = () =>
  useQuery(profileKeys.devices, (signal) => profileService().listDevices(signal))

export const useActivity = () =>
  useQuery(profileKeys.activity, (signal) => profileService().listActivity(signal))

export const useNewSignIn = () =>
  useQuery(profileKeys.newSignIn, (signal) => profileService().getNewSignIn(signal))
