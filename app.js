// app.js
App({
  globalData: {
    currentUser: null,
    baseUrl: "http://localhost:8080",
    isNavigating: false
  },

  onLaunch() {
    const user = wx.getStorageSync("currentUser")
    if (user) this.globalData.currentUser = user

    // 首次启动初始化 Mock 数据
    const DEFAULT_USERS = [
      { username: "admin",    password: "admin123", role: "admin" },
      { username: "user",     password: "user123",  role: "user"  },
      { username: "zhangsan", password: "123456",   role: "user"  }
    ]
    const DEFAULT_FOODS = [
      { id: 1, name: "红烧肉",     price: 38.00, category: "家常菜", desc: "肥而不腻，入口即化",
        ingredients: [{ name: "五花肉", amount: "500g" }, { name: "冰糖", amount: "30g" }, { name: "生抽", amount: "15ml" }, { name: "老抽", amount: "10ml" }, { name: "料酒", amount: "20ml" }, { name: "姜片", amount: "3片" }, { name: "八角", amount: "2颗" }] },
      { id: 2, name: "宫保鸡丁",   price: 28.00, category: "家常菜", desc: "酸甜微辣，经典川菜",
        ingredients: [{ name: "鸡胸肉", amount: "300g" }, { name: "花生米", amount: "50g" }, { name: "干辣椒", amount: "8个" }, { name: "花椒", amount: "3g" }, { name: "葱白", amount: "1段" }, { name: "蒜", amount: "3瓣" }, { name: "白醋", amount: "15ml" }, { name: "白糖", amount: "10g" }] },
      { id: 3, name: "番茄炒蛋",   price: 18.00, category: "家常菜", desc: "家常美味，营养开胃",
        ingredients: [{ name: "番茄", amount: "2个" }, { name: "鸡蛋", amount: "3个" }, { name: "葱花", amount: "适量" }, { name: "盐", amount: "3g" }, { name: "白糖", amount: "5g" }] },
      { id: 4, name: "麻婆豆腐",   price: 22.00, category: "家常菜", desc: "麻辣鲜香，下饭神器",
        ingredients: [{ name: "嫩豆腐", amount: "1块" }, { name: "牛肉末", amount: "80g" }, { name: "郫县豆瓣酱", amount: "2勺" }, { name: "花椒粉", amount: "5g" }, { name: "蒜苗", amount: "适量" }, { name: "姜蒜末", amount: "适量" }] },
      { id: 5, name: "糖醋排骨",   price: 32.00, category: "家常菜", desc: "外酥里嫩，酸甜可口",
        ingredients: [{ name: "猪肋排", amount: "500g" }, { name: "冰糖", amount: "40g" }, { name: "白醋", amount: "30ml" }, { name: "生抽", amount: "15ml" }, { name: "料酒", amount: "15ml" }, { name: "姜片", amount: "3片" }] },
      { id: 6, name: "米饭",       price: 2.00,  category: "主食",   desc: "一碗管饱",
        ingredients: [{ name: "大米", amount: "150g" }, { name: "清水", amount: "200ml" }] },
      { id: 7, name: "蛋炒饭",     price: 15.00, category: "主食",   desc: "粒粒分明，香气扑鼻",
        ingredients: [{ name: "米饭", amount: "1碗" }, { name: "鸡蛋", amount: "2个" }, { name: "葱花", amount: "适量" }, { name: "盐", amount: "3g" }, { name: "生抽", amount: "5ml" }] },
      { id: 8, name: "酸辣汤",     price: 12.00, category: "汤品",   desc: "开胃解腻",
        ingredients: [{ name: "豆腐丝", amount: "50g" }, { name: "木耳", amount: "10g" }, { name: "胡萝卜丝", amount: "30g" }, { name: "鸡蛋", amount: "1个" }, { name: "白醋", amount: "20ml" }, { name: "胡椒粉", amount: "3g" }, { name: "水淀粉", amount: "适量" }] },
      { id: 9, name: "紫菜蛋花汤", price: 10.00, category: "汤品",   desc: "清淡营养",
        ingredients: [{ name: "紫菜", amount: "5g" }, { name: "鸡蛋", amount: "2个" }, { name: "虾皮", amount: "5g" }, { name: "葱花", amount: "适量" }, { name: "盐", amount: "3g" }] }
    ]
    if (!wx.getStorageSync("users"))  wx.setStorageSync("users",  DEFAULT_USERS)
    if (!wx.getStorageSync("foods"))  wx.setStorageSync("foods",  DEFAULT_FOODS)
    else {
      const existing = wx.getStorageSync("foods")
      let patched = false
      const patch = existing.map(f => {
        const def = DEFAULT_FOODS.find(d => d.id === f.id)
        if (def && !f.ingredients) { patched = true; return { ...f, ingredients: def.ingredients } }
        return f
      })
      if (patched) wx.setStorageSync("foods", patch)
    }
    if (!wx.getStorageSync("orders")) wx.setStorageSync("orders", [])
  },

  setLoginUser(user) {
    this.globalData.currentUser = user
    wx.setStorageSync("currentUser", user)
  },

  logout() {
    this.globalData.currentUser = null
    wx.removeStorageSync("currentUser")
    wx.removeStorageSync("cart")
  },

  getCurrentUser() {
    return this.globalData.currentUser || wx.getStorageSync("currentUser")
  }
})
