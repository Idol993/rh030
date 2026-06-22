export interface CreditBlacklist {
  id: string
  passengerId: string
  passengerName: string
  type: '逃票' | '冒用' | '霸座' | '恶意退票'
  description: string
  status: 'effective' | 'appealed' | 'expired' | 'reversed'
  effectiveFrom: string
  effectiveTo: string
  createdAt: string
}

export const blacklist: CreditBlacklist[] = [
  { id: 'BL001', passengerId: '510101199808088888', passengerName: '周九', type: '冒用', description: '冒用他人证件乘车', status: 'effective', effectiveFrom: '2026-06-19', effectiveTo: '2026-09-19', createdAt: '2026-06-19T08:50:00Z' },
  { id: 'BL002', passengerId: '110101199001011234', passengerName: '张伟', type: '恶意退票', description: '当月累计退票8次', status: 'appealed', effectiveFrom: '2026-06-20', effectiveTo: '2026-07-20', createdAt: '2026-06-20T10:00:00Z' },
]

export function checkCreditRestriction(passengerId: string): CreditBlacklist | null {
  const now = new Date()
  for (const record of blacklist) {
    if (record.passengerId === passengerId) {
      if (record.status === 'effective') {
        if (now.getTime() > new Date(record.effectiveTo).getTime()) {
          record.status = 'expired'
          continue
        }
        return record
      }
      if (record.status === 'appealed') {
        if (now.getTime() > new Date(record.effectiveTo).getTime()) {
          record.status = 'expired'
        }
      }
    }
  }
  return null
}

export function generateBlacklistId(): string {
  return 'BL' + Date.now().toString().slice(-6) + Math.floor(Math.random() * 1000).toString().padStart(3, '0')
}
