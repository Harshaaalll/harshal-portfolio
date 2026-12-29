// Moving pictures for the work blocks on the Experience page, keyed by the block id in ExperienceSection.jsx.
// They have no lettering: each block's title and number are real text below its picture.
import GateStamp from './GateStamp.jsx'
import ListenBoard from './ListenBoard.jsx'
import SimPhones from './SimPhones.jsx'
import PromptCut from './PromptCut.jsx'
import ModelSwitch from './ModelSwitch.jsx'
import AuditLock from './AuditLock.jsx'

export const workCovers = {
  gate: GateStamp,
  listen: ListenBoard,
  sim: SimPhones,
  prompt: PromptCut,
  switch: ModelSwitch,
  audit: AuditLock,
}
