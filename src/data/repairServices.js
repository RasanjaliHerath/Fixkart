import { BatteryCharging, Camera, Cpu, Headphones, Smartphone, Usb } from 'lucide-react'

export const repairServices = [
  { id: 'screen-replacement', title: 'Screen Replacement', description: 'Cracked glass, display lines or an unresponsive screen.', Icon: Smartphone },
  { id: 'battery-replacement', title: 'Battery Replacement', description: 'Fast drain, unexpected shutdowns or charging concerns.', Icon: BatteryCharging },
  { id: 'charging-port-repair', title: 'Charging Port Repair', description: 'Loose connections or a device that will not charge.', Icon: Usb },
  { id: 'camera-repair', title: 'Camera Repair', description: 'Camera focus, lens or image capture issues.', Icon: Camera },
  { id: 'speaker-microphone-repair', title: 'Speaker / Microphone Repair', description: 'Call audio, speaker or microphone concerns.', Icon: Headphones },
  { id: 'software-troubleshooting', title: 'Software Troubleshooting', description: 'Help with software, setup or device performance.', Icon: Cpu },
]

export const repairStatuses = ['Request Submitted', 'Under Review', 'Appointment Confirmed', 'Device Received', 'Repair in Progress', 'Ready for Collection', 'Completed', 'Cancelled']
