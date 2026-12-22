import { cn } from './cn';

export { cn };

export function getStatusBadgeClass(status: string): string {
  const s = status.toLowerCase();
  if (
    s.includes('paid') && !s.includes('unpaid') && !s.includes('partial') ||
    s === 'active' || s === 'completed' || s === 'delivered' || s === 'passed' ||
    s === 'approved' || s === 'accepted' || s === 'closed' || s === 'received' ||
    s === 'converted' || s === 'stock registered' || s === 'reconciled' || s === 'ready' ||
    s === 'ready for delivery' || s === 'resolved' || s === 'available' || s === 'fulfilled'
  ) {
    return 'bg-[#24734D]/12 text-[#24734D] dark:bg-[#45805A]/20 dark:text-[#86C7A0] border-[#24734D]/25';
  }
  if (
    s.includes('production') || s.includes('cutting') || s.includes('assembly') ||
    s.includes('finishing') || s.includes('polishing') || s.includes('upholstery') ||
    s.includes('joinery') || s.includes('design') || s.includes('in progress') ||
    s.includes('in service') || s.includes('inspection') || s.includes('review')
  ) {
    return 'bg-[#8262A6]/12 text-[#6B4E8E] dark:bg-[#8262A6]/22 dark:text-[#C4AEE0] border-[#8262A6]/25';
  }
  if (
    s.includes('transit') || s.includes('dispatch') || s.includes('out for delivery') ||
    s.includes('scheduled') || s.includes('assigned') || s.includes('issued') ||
    s.includes('sent') || s.includes('confirmed') || s.includes('allocated')
  ) {
    return 'bg-[#267E8A]/12 text-[#1E6670] dark:bg-[#267E8A]/22 dark:text-[#7ECBD6] border-[#267E8A]/25';
  }
  if (
    s.includes('reserved') || s.includes('partial') || s.includes('pending') ||
    s.includes('awaiting') || s.includes('negotiation') || s.includes('hold') ||
    s.includes('revision') || s.includes('rescheduled') || s.includes('maintenance') ||
    s.includes('open') || s.includes('claim')
  ) {
    return 'bg-[#A76A18]/12 text-[#8F5912] dark:bg-[#B78432]/22 dark:text-[#E5B869] border-[#A76A18]/25';
  }
  if (
    s.includes('fail') || s.includes('overdue') || s.includes('shortage') ||
    s.includes('damaged') || s.includes('rework') || s.includes('reject') ||
    s.includes('cancel') || s.includes('void') || s.includes('unpaid') ||
    s.includes('expired') || s.includes('out of stock') || s.includes('lost') ||
    s.includes('critical') || s.includes('discrepancy')
  ) {
    return 'bg-[#BC4545]/12 text-[#9E3535] dark:bg-[#BC4545]/22 dark:text-[#EB9696] border-[#BC4545]/25';
  }
  if (s.includes('draft') || s.includes('archived') || s.includes('inactive') || s.includes('planned')) {
    return 'bg-[#777C77]/12 text-[#5A605A] dark:bg-[#777C77]/22 dark:text-[#B5BCB5] border-[#777C77]/25';
  }
  return 'bg-[#326DAB]/12 text-[#26568A] dark:bg-[#326DAB]/22 dark:text-[#8FB8E3] border-[#326DAB]/25';
}
