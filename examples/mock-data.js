(function (global) {
  const mockOrder = {
    orderId: 'ORD10086',
    orderNo: '2024062000010086',
    returnOrderNo: 'RT202406210001',
    returnType: 'return',
    products: [
      {
        id: 'SKU001',
        name: '【热销款】经典圆领纯棉短袖T恤男夏季新款宽松休闲透气半袖上衣',
        image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=T-Shirt',
        sku: 'SKU001-WHITE-L',
        spec: '颜色：白色 / 尺码：L',
        quantity: 1,
        price: 99.0
      },
      {
        id: 'SKU002',
        name: '男士牛仔裤直筒宽松2024春季新款潮流百搭休闲长裤',
        image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Jeans',
        sku: 'SKU002-BLUE-32',
        spec: '颜色：蓝色 / 尺码：32',
        quantity: 1,
        price: 199.0
      }
    ],
    totalAmount: 298.0,
    refundAmount: 298.0,
    createdAt: '2024-06-20T10:30:00+08:00',
    currency: 'CNY'
  };

  const mockProgress = {
    status: 'shipping',
    estimatedCompletionTime: '2024-06-28T18:00:00+08:00',
    progressNodes: [
      { key: 'apply', status: 'done', title: '提交申请', time: '2024-06-21T09:15:00+08:00', description: '用户提交退货退款申请', operator: '张三 (买家)' },
      { key: 'audit', status: 'done', title: '商家审核', time: '2024-06-21T14:30:00+08:00', description: '商家已同意您的退货申请，请在7天内寄出商品', operator: '客服小美' },
      { key: 'ship', status: 'active', title: '寄回商品', time: '2024-06-22T16:20:00+08:00', description: '等待商家签收' },
      { key: 'receive', status: 'pending', title: '商家收货' },
      { key: 'refund', status: 'pending', title: '退款处理' },
      { key: 'complete', status: 'pending', title: '完成' }
    ],
    audit: {
      status: 'approved',
      auditor: '客服小美',
      auditTime: '2024-06-21T14:30:00+08:00',
      remark: '请妥善包装并在寄出后填写物流单号'
    },
    returnAddress: {
      name: '售后部-李经理',
      phone: '13800138000',
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      detail: '文三路90号东部软件园科技大厦A座12层1201室',
      zipCode: '310012'
    },
    logistics: {
      company: '顺丰速运',
      companyCode: 'SF',
      trackingNo: 'SF1234567890123',
      status: 'transit',
      events: [
        { time: '2024-06-22T16:20:00+08:00', status: '快递已揽收', description: '快件已被【杭州西湖区营业点】揽收', location: '杭州市' },
        { time: '2024-06-22T19:45:00+08:00', status: '运输中', description: '快件已到达【杭州转运中心】，正在分拣中', location: '杭州市' },
        { time: '2024-06-23T04:20:00+08:00', status: '运输中', description: '快件已到达【上海转运中心】', location: '上海市' },
        { time: '2024-06-23T08:30:00+08:00', status: '派送中', description: '快件正在派送中，派送员：王师傅 13800138999', location: '上海市浦东新区' }
      ]
    },
    refundNodes: [
      { key: 'apply', title: '申请退款', status: 'done', time: '2024-06-21T09:15:00+08:00', amount: 298.0 },
      { key: 'audit', title: '审核通过', status: 'done', time: '2024-06-21T14:30:00+08:00' },
      { key: 'refund', title: '退款到账', status: 'pending', channel: '原路退回 (支付宝)' }
    ],
    canUrge: true,
    canCancel: true
  };

  const mockProgressWithNotes = {
    ...mockProgress,
    internalNotes: [
      { id: 'note_001', content: '客户催单，已联系仓库优先处理', operator: '客服小王', createdAt: '2024-06-22T11:30:00+08:00', isInternal: true },
      { id: 'note_002', content: '用户反馈商品颜色发错，已核实补发', operator: '客服小李', createdAt: '2024-06-22T15:45:00+08:00', isInternal: true }
    ],
    canAddNote: true
  };

  const mockPendingProgress = {
    status: 'pending',
    estimatedCompletionTime: '2024-06-30T18:00:00+08:00',
    progressNodes: [
      { key: 'apply', status: 'done', title: '提交申请', time: '2024-06-21T09:15:00+08:00' },
      { key: 'audit', status: 'active', title: '商家审核', description: '预计24小时内处理' },
      { key: 'ship', status: 'pending', title: '寄回商品' },
      { key: 'receive', status: 'pending', title: '商家收货' },
      { key: 'refund', status: 'pending', title: '退款处理' },
      { key: 'complete', status: 'pending', title: '完成' }
    ],
    refundNodes: [
      { key: 'apply', title: '申请退款', status: 'done', amount: 298.0 },
      { key: 'audit', title: '审核通过', status: 'active' },
      { key: 'refund', title: '退款到账', status: 'pending' }
    ],
    canUrge: true,
    canCancel: true
  };

  const mockMultiProductOrder = {
    orderId: 'ORD20088',
    orderNo: '2024062200010088',
    returnType: 'return',
    products: [
      { id: 'SKU101', name: '夏季纯棉短袖T恤男宽松半袖', image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=T-Shirt', spec: '白色 / L', quantity: 1, price: 89.9 },
      { id: 'SKU102', name: '男士休闲直筒牛仔裤春秋款', image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Jeans', spec: '深蓝 / 31', quantity: 1, price: 179.0 },
      { id: 'SKU103', name: '透气网面运动跑步鞋', image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Shoes', spec: '黑色 / 42', quantity: 1, price: 359.0 }
    ],
    totalAmount: 627.9,
    refundAmount: 627.9,
    createdAt: '2024-06-22T14:20:00+08:00',
    currency: 'CNY'
  };

  const mockOrder2 = {
    orderId: 'ORD30099',
    orderNo: '2024062300010099',
    returnOrderNo: 'RT202406230002',
    returnType: 'exchange',
    products: [
      { id: 'SKU201', name: '女士连衣裙夏季新款法式复古', image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Dress', spec: '黑色 / M', quantity: 1, price: 259.0 }
    ],
    totalAmount: 259.0,
    refundAmount: 0,
    createdAt: '2024-06-23T09:10:00+08:00',
    currency: 'CNY'
  };

  const mockProgress2 = {
    status: 'pending',
    estimatedCompletionTime: '2024-07-02T18:00:00+08:00',
    progressNodes: [
      { key: 'apply', status: 'done', title: '提交申请', time: '2024-06-23T09:10:00+08:00', description: '用户提交换货申请', operator: '李四 (买家)' },
      { key: 'audit', status: 'active', title: '商家审核', description: '审核中，请耐心等待' },
      { key: 'ship', status: 'pending', title: '寄回商品' },
      { key: 'receive', status: 'pending', title: '商家收货' },
      { key: 'refund', status: 'pending', title: '换货发出' },
      { key: 'complete', status: 'pending', title: '完成' }
    ],
    refundNodes: [
      { key: 'apply', title: '申请换货', status: 'done', time: '2024-06-23T09:10:00+08:00' },
      { key: 'audit', title: '审核通过', status: 'active' },
      { key: 'refund', title: '换货发出', status: 'pending' }
    ],
    internalNotes: [
      { id: 'note_ord2_001', content: '换货订单，库存充足可直接发', operator: '客服小周', createdAt: '2024-06-23T10:00:00+08:00', isInternal: true }
    ],
    canUrge: true,
    canCancel: true,
    canAddNote: true
  };

  const mockOrder3 = {
    orderId: 'ORD40100',
    orderNo: '2024062400010100',
    returnType: 'refund_only',
    products: [
      { id: 'SKU301', name: '智能手表运动监测心率血氧', image: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Watch', spec: '银色 / 标准版', quantity: 1, price: 599.0 }
    ],
    totalAmount: 599.0,
    refundAmount: 599.0,
    createdAt: '2024-06-24T16:40:00+08:00',
    currency: 'CNY'
  };

  const mockBackendOrderData = {
    id: 'ORD99999',
    order_sn: 'BH20240625-99999',
    return_type: 'refund_only',
    items: [
      { sku_id: 'P001', goods_name: '无线蓝牙耳机', image_url: 'https://dummyimage.com/200x200/f3f4f6/6b7280&text=Earphone', spec_info: '黑色 / 标准版', count: 1, unit_price: 299.0 }
    ],
    pay_amount: 299.0,
    create_time: '2024-06-25 10:30:00'
  };

  const mockBackendMappingConfig = {
    order: { orderId: 'id', orderNo: 'order_sn', returnType: 'return_type', products: 'items', totalAmount: 'pay_amount', createdAt: 'create_time' },
    product: { id: 'sku_id', name: 'goods_name', image: 'image_url', price: 'unit_price', spec: 'spec_info', quantity: 'count' }
  };

  let noteCounter = 100;

  function mockUploadHandler(file) {
    return new Promise(function (resolve) {
      var reader = new FileReader();
      reader.onload = function () {
        setTimeout(function () {
          resolve({
            id: 'img_' + Math.random().toString(36).slice(2, 10),
            url: reader.result,
            name: file.name,
            size: file.size,
            type: file.type
          });
        }, 800);
      };
      reader.readAsDataURL(file);
    });
  }

  function mockFetchProgress(orderId) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve(mockProgress);
      }, 1000);
    });
  }

  function mockFetchProgressEmpty(orderId) {
    return new Promise(function (resolve) {
      setTimeout(function () { resolve(null); }, 800);
    });
  }

  function mockSubmit(data) {
    console.log('Submit return data:', data);
    return new Promise(function (resolve) { setTimeout(resolve, 1500); });
  }

  function mockCancel(orderId) {
    console.log('Cancel return for order:', orderId);
    return new Promise(function (resolve) { setTimeout(resolve, 800); });
  }

  function mockUrge(orderId) {
    console.log('Urge processing for order:', orderId);
    return new Promise(function (resolve) { setTimeout(resolve, 500); });
  }

  function mockAddNote(orderId, note) {
    console.log('Add note for order:', orderId, note);
    return new Promise(function (resolve) {
      setTimeout(function () {
        noteCounter++;
        resolve({
          id: 'note_new_' + noteCounter,
          nodeKey: note.nodeKey,
          content: note.content,
          operator: '当前客服',
          createdAt: new Date().toISOString(),
          isInternal: true
        });
      }, 500);
    });
  }

  global.MockData = {
    mockOrder: mockOrder,
    mockProgress: mockProgress,
    mockProgressWithNotes: mockProgressWithNotes,
    mockPendingProgress: mockPendingProgress,
    mockMultiProductOrder: mockMultiProductOrder,
    mockOrder2: mockOrder2,
    mockProgress2: mockProgress2,
    mockOrder3: mockOrder3,
    mockBackendOrderData: mockBackendOrderData,
    mockBackendMappingConfig: mockBackendMappingConfig,
    mockUploadHandler: mockUploadHandler,
    mockFetchProgress: mockFetchProgress,
    mockFetchProgressEmpty: mockFetchProgressEmpty,
    mockSubmit: mockSubmit,
    mockCancel: mockCancel,
    mockUrge: mockUrge,
    mockAddNote: mockAddNote
  };
})(window);
