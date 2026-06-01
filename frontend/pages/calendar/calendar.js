const app = getApp();
Page({
  data: {
    navBarHeight: 0,
    calYear: 2025,
    calMonth: 3,
    calSelectedDay: 5,
    days: [],
    appts: []
  },
  onLoad() {
    this.setData({ navBarHeight: app.globalData.navBarHeight || 88 });
    this.renderCalendar();
  },
  goBack() { wx.navigateBack(); },
  renderCalendar() {
    const { calYear, calMonth, calSelectedDay } = this.data;
    const firstDay = new Date(calYear, calMonth - 1, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth, 0).getDate();
    const prevDays = new Date(calYear, calMonth - 1, 0).getDate();
    const today = new Date();
    
    let days = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ d: prevDays - i, type: 'other' });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = (d === today.getDate() && calMonth === today.getMonth() + 1 && calYear === today.getFullYear());
      const isSelected = d === calSelectedDay;
      const key = `${calYear}-3-${d}`; // Simplification for mock data
      const hasAppt = ['2025-3-5','2025-3-8','2025-3-12'].includes(key) && calMonth === 3;
      days.push({ d, type: isToday ? 'today' : 'current', selected: isSelected, hasAppt });
    }
    const remaining = (7 - (firstDay + daysInMonth) % 7) % 7;
    for (let i = 1; i <= remaining; i++) {
      days.push({ d: i, type: 'other' });
    }
    
    // Mock appts
    let appts = [];
    const key = `${calYear}-${calMonth}-${calSelectedDay}`;
    if (key === '2025-3-5') appts = [{time:'09:00',svc:'超声波洁牙',status:'待服务',clinic:'瑞尔齿科',doc:'王医师'}];
    else if (key === '2025-3-8') appts = [{time:'09:00',svc:'超声波洁牙',status:'待服务',clinic:'瑞尔齿科',doc:'王医师'},{time:'14:00',svc:'口腔检查',status:'待服务',clinic:'佳美口腔',doc:'李医师'}];
    else if (key === '2025-3-12') appts = [{time:'14:00',svc:'口腔全面检查',status:'待服务',clinic:'佳美口腔',doc:'李医师'}];
    
    this.setData({ days, appts });
  },
  calPrev() {
    let { calYear, calMonth } = this.data;
    calMonth--;
    if (calMonth < 1) { calMonth = 12; calYear--; }
    this.setData({ calMonth, calYear, calSelectedDay: 1 });
    this.renderCalendar();
  },
  calNext() {
    let { calYear, calMonth } = this.data;
    calMonth++;
    if (calMonth > 12) { calMonth = 1; calYear++; }
    this.setData({ calMonth, calYear, calSelectedDay: 1 });
    this.renderCalendar();
  },
  selectCalDay(e) {
    const d = e.currentTarget.dataset.d;
    const type = e.currentTarget.dataset.type;
    if (type === 'other') return;
    this.setData({ calSelectedDay: d });
    this.renderCalendar();
  }
});