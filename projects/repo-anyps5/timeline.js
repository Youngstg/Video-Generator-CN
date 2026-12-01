// timeline.js — Timeline Constants & Node Registry for AnyPS5 (Dark Tech Keynote)
export const DURATION = 45.0;

export const T_PULL = 5.8;
export const T_FREEZE = 14.5;
export const T_SNAP = 24.2;
export const T_NUMBER = 32.0;
export const T_SHIPPED = 38.5;

export const NODES = [
  {
    name: 'libkernel.prx',
    syscalls: 342,
    subtext: 'Sony FreeBSD kernel syscall table',
    snappedSubtext: 'Linked: Win32 KERNEL32 API'
  },
  {
    name: 'libSceGnmDriver.prx',
    syscalls: 512,
    subtext: 'Proprietary AGC / GNM GPU bytecode',
    snappedSubtext: 'Translated: SPIR-V Vulkan 1.3'
  },
  {
    name: 'libSceSysmodule.prx',
    syscalls: 128,
    subtext: 'Encrypted console module manager',
    snappedSubtext: 'Linked: Dynamic Link Library'
  },
  {
    name: 'libScePad.prx',
    syscalls: 84,
    subtext: 'Raw DualSense Bluetooth driver',
    snappedSubtext: 'Linked: XInput & DirectInput'
  },
  {
    name: 'libSceAudioOut.prx',
    syscalls: 96,
    subtext: 'Tempest 3D audio DSP pipeline',
    snappedSubtext: 'Linked: WASAPI Direct Stream'
  },
  {
    name: 'libSceSaveData.prx',
    syscalls: 64,
    subtext: 'Console encrypted save storage',
    snappedSubtext: 'Linked: Local AppData Storage'
  },
  {
    name: 'libSceUserService.prx',
    syscalls: 72,
    subtext: 'PSN account user service',
    snappedSubtext: 'Linked: Offline User Profile'
  },
  {
    name: 'libSceVideoOut.prx',
    syscalls: 180,
    subtext: 'Proprietary display HDMI encoder',
    snappedSubtext: 'Linked: DXGI Swapchain Presentation'
  }
];
