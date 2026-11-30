import { Service } from '@angular/core';
import { Group } from '../../interfaces/group/group';

export type DateStageType = 'd' | 's' | 't' | '';

export interface DistributionStageResult {
  type: DateStageType;
  date: Date;
}

@Service()
export class TypeDateService {
  private parseDate(value: string | Date | null | undefined): Date | null {
    if (!value) return null;

    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? null : value;
    }

    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const month = Number(dateOnlyMatch[2]) - 1;
      const day = Number(dateOnlyMatch[3]);
      const localDate = new Date(year, month, day);
      return Number.isNaN(localDate.getTime()) ? null : localDate;
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  isGroupEnded(data: Group, now: Date = new Date()): boolean {
    if (data.is_ended) return true;

    const swapDate = this.parseDate(data.swap_date);
    return !!swapDate && swapDate.getTime() <= now.getTime();
  }

  isDistributionEnded(data: Group, now: Date = new Date()): DistributionStageResult {
    if (this.isGroupEnded(data, now)) {
      return { type: '', date: now };
    }

    const distributionDate = this.parseDate(data.distribution_date);
    const swapDate = this.parseDate(data.swap_date);

    if (!distributionDate || !swapDate) {
      return { type: '', date: now };
    }

    const currentTime = now.getTime();
    const distributionTime = distributionDate.getTime();
    const swapTime = swapDate.getTime();
    const sameSwapDay = now.getFullYear() === swapDate.getFullYear()
      && now.getMonth() === swapDate.getMonth()
      && now.getDate() === swapDate.getDate();

    if (sameSwapDay) {
      return { type: 't', date: swapDate };
    }

    if (data.is_selected_gifters) {
      return currentTime < swapTime
        ? { type: 's', date: swapDate }
        : { type: '', date: now };
    }

    if (currentTime < distributionTime) {
      return { type: 'd', date: distributionDate };
    }

    if (currentTime < swapTime) {
      return { type: 's', date: swapDate };
    }

    return { type: '', date: now };
  }
}
