const app = getApp()
const { request } = require("../../utils/request.js")

Page({
  data: { username: "", password: "", loading: false },

  onUsernameInput(e) { this.setData({ username: e.detail.value }) },
  onPasswordInput(e) { this.setData({ password: e.detail.value }) },

  async onLogin() {
    const { username, password } = this.data
    if (!username || !password) {
      wx.showToast({ title: "请填写用户名和密码", icon: "none" })
      return
    }
    this.setData({ loading: true })
    const res = await request({ url: "/auth/login", method: "POST", data: { username, password } })
    this.setData({ loading: false })
    if (res.success) {
      if (res.data.token) wx.setStorageSync("token", res.data.token)
      app.setLoginUser(res.data)
      app.globalData.isNavigating = false
      wx.showToast({ title: "登录成功", icon: "success" })
      setTimeout(() => {
        if (res.data.role === "admin") wx.reLaunch({ url: "/pages/admin/admin" })
        else wx.reLaunch({ url: "/pages/home/home" })
      }, 600)
    } else {
      wx.showToast({ title: res.msg || "登录失败", icon: "none" })
    }
  },

  fillAdmin() { this.setData({ username: "admin",   password: "admin123" }) },
  fillUser()  { this.setData({ username: "user",    password: "user123"  }) }
})
