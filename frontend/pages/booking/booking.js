const app = getApp();
const { getStoreList, getStoreServices } = require("../../api/store");
const { getServiceDoctors } = require("../../api/service");
const { getAvailableSlots, createAppointment } = require("../../api/appointment");

function asList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.list)) return payload.list;
  return [];
}

Page({
  data: {
    navBarHeight: 0,
    bookStep: 1,
    loading: false,
    stores: [],
    services: [],
    doctors: [],
    timeSlots: [],
    bookData: {
      store: null,
      service: null,
      doctor: null,
      date: "",
      time: "",
      customerName: "",
      customerPhone: "",
      remark: ""
    }
  },
  async onLoad(options) {
    this.preferredStoreId = options.storeId ? Number(options.storeId) : null;
    const userInfo = wx.getStorageSync("userInfo") || {};
    this.setData({
      navBarHeight: app.globalData.navBarHeight || 88,
      "bookData.customerName": userInfo.nickname || "",
      "bookData.customerPhone": userInfo.phone || ""
    });
    await this.initBookingData();
  },

  async initBookingData() {
    this.setData({ loading: true });
    try {
      const storeData = await getStoreList({ pageSize: 20 });
      const stores = asList(storeData);
      const selectedStore =
        stores.find((item) => item.id === this.preferredStoreId) ||
        stores[0] ||
        null;
      this.setData({
        stores,
        "bookData.store": selectedStore
      });
      if (selectedStore) {
        await this.loadStoreServices(selectedStore.id);
      }
    } catch (error) {
      wx.showToast({ title: "门店加载失败", icon: "none" });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadStoreServices(storeId) {
    const services = asList(await getStoreServices(storeId));
    this.setData({
      services,
      doctors: [],
      timeSlots: [],
      "bookData.service": null,
      "bookData.doctor": null,
      "bookData.time": ""
    });
  },

  async loadDoctors(serviceId, storeId) {
    const doctors = asList(await getServiceDoctors(serviceId, storeId));
    this.setData({
      doctors,
      timeSlots: [],
      "bookData.doctor": null,
      "bookData.time": ""
    });
  },

  async loadTimeSlots() {
    const { service, doctor, date } = this.data.bookData;
    if (!service || !doctor || !date) return;

    const data = await getAvailableSlots({
      service_id: service.id,
      doctor_id: doctor.id,
      date
    });

    const allSlots = data.all_slots || [];
    this.setData({
      timeSlots: allSlots.map((item) => ({
        t: item.time,
        disabled: !item.available
      })),
      "bookData.time": ""
    });
  },

  bookingBack() {
    if (this.data.bookStep > 1) {
      this.setData({ bookStep: this.data.bookStep - 1 });
    } else {
      wx.navigateBack();
    }
  },
  async bookSelectStore(e) {
    const idx = e.currentTarget.dataset.i;
    const store = this.data.stores[idx];
    if (!store) return;
    this.setData({ "bookData.store": store });
    await this.loadStoreServices(store.id);
  },
  async bookSelectSvc(e) {
    const idx = e.currentTarget.dataset.i;
    const service = this.data.services[idx];
    if (!service) return;
    this.setData({ "bookData.service": service });
    const storeId = this.data.bookData.store && this.data.bookData.store.id;
    await this.loadDoctors(service.id, storeId);
  },
  async bookSelectDoc(e) {
    const idx = e.currentTarget.dataset.i;
    const doctor = this.data.doctors[idx];
    if (!doctor) return;
    this.setData({ "bookData.doctor": doctor });
    await this.loadTimeSlots();
  },
  async onDateChange(e) {
    this.setData({ "bookData.date": e.detail.value });
    await this.loadTimeSlots();
  },
  onNameInput(e) {
    this.setData({ "bookData.customerName": e.detail.value });
  },
  onPhoneInput(e) {
    this.setData({ "bookData.customerPhone": e.detail.value });
  },
  onRemarkInput(e) {
    this.setData({ "bookData.remark": e.detail.value });
  },
  bookSelectTime(e) {
    if (e.currentTarget.dataset.disabled) return;
    this.setData({ 'bookData.time': e.currentTarget.dataset.t });
  },
  bookNext() {
    const { service, doctor, date, time } = this.data.bookData;
    if (this.data.bookStep === 1 && !service) return;
    if (this.data.bookStep === 2 && !doctor) return;
    if (this.data.bookStep === 3 && (!date || !time)) return;
    if (this.data.bookStep < 4) {
      this.setData({ bookStep: this.data.bookStep + 1 });
    }
  },
  async bookSubmit() {
    const { store, service, doctor, date, time, customerName, customerPhone, remark } = this.data.bookData;
    if (!store || !service || !doctor || !date || !time || !customerName || !customerPhone) {
      wx.showToast({ title: "请完整填写预约信息", icon: "none" });
      return;
    }
    wx.showLoading({ title: "提交中" });
    try {
      await createAppointment({
        service_id: service.id,
        doctor_id: doctor.id,
        store_id: store.id,
        appointment_date: date,
        appointment_time: time,
        customer_name: customerName,
        customer_phone: customerPhone,
        remark
      });
      wx.hideLoading();
      wx.showToast({ title: "预约成功", icon: "success" });
      setTimeout(() => {
        wx.navigateTo({ url: "/pages/my-appt/my-appt" });
      }, 600);
    } catch (error) {
      wx.hideLoading();
      wx.showToast({ title: (error && error.message) || "预约失败", icon: "none" });
    }
  }
});