const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// 案例数据文件路径
const CASES_FILE = path.join(__dirname, 'data', 'cases.json');
const MEMBERS_FILE = path.join(__dirname, 'data', 'members.json');

// 初始化数据目录
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

// 初始化案例数据
if (!fs.existsSync(CASES_FILE)) {
    const initialCases = [
        {
            id: 1,
            title: 'Python数据可视化实战',
            description: '使用Matplotlib和Seaborn创建精美图表',
            author: '数据科学家',
            date: '2024-01-15',
            category: 'Python',
            views: 1256,
            likes: 89,
            content: '本案例介绍如何使用Python进行数据可视化，包括折线图、柱状图、散点图等多种图表类型的实现方法。'
        },
        {
            id: 2,
            title: 'React组件封装技巧',
            description: '从零开始封装可复用的React组件',
            author: '前端工程师',
            date: '2024-01-14',
            category: '前端',
            views: 892,
            likes: 67,
            content: '学习如何封装高质量的React组件，包括props设计、状态管理、生命周期等关键知识点。'
        },
        {
            id: 3,
            title: '机器学习入门：线性回归',
            description: '从理论到实践，掌握线性回归算法',
            author: 'AI研究员',
            date: '2024-01-13',
            category: 'AI',
            views: 2103,
            likes: 156,
            content: '详细讲解线性回归的数学原理，并使用Python实现完整的线性回归模型。'
        },
        {
            id: 4,
            title: 'Docker容器化部署指南',
            description: '将应用程序容器化，实现快速部署',
            author: '云计算专家',
            date: '2024-01-12',
            category: 'DevOps',
            views: 1543,
            likes: 112,
            content: '学习Docker的核心概念，掌握Dockerfile编写和容器部署的最佳实践。'
        },
        {
            id: 5,
            title: '算法刷题：二叉树遍历',
            description: '深度解析二叉树的三种遍历方式',
            author: '算法大神',
            date: '2024-01-11',
            category: '算法',
            views: 3421,
            likes: 234,
            content: '深入理解前序、中序、后序遍历的递归和迭代实现方法，附带LeetCode实战题目。'
        },
        {
            id: 6,
            title: 'Python异步编程入门',
            description: '使用asyncio提升程序性能',
            author: '全栈开发者',
            date: '2024-01-10',
            category: 'Python',
            views: 987,
            likes: 78,
            content: '学习Python异步编程的基本概念，掌握async/await语法和协程的使用方法。'
        }
    ];
    fs.writeFileSync(CASES_FILE, JSON.stringify(initialCases, null, 2));
}

// 初始化成员数据
if (!fs.existsSync(MEMBERS_FILE)) {
    const initialMembers = [
        { id: 1, name: '小明同学', role: 'Python学习者', posts: 12, followers: 45 },
        { id: 2, name: 'AI研究员', role: 'AI工程师', posts: 28, followers: 128 },
        { id: 3, name: '数据科学家', role: '数据分析师', posts: 19, followers: 96 },
        { id: 4, name: '全栈开发者', role: '全栈工程师', posts: 35, followers: 156 },
        { id: 5, name: '算法大神', role: '算法工程师', posts: 42, followers: 234 },
        { id: 6, name: '编程达人', role: '技术博主', posts: 56, followers: 312 },
        { id: 7, name: '网络安全师', role: '安全工程师', posts: 15, followers: 67 }
    ];
    fs.writeFileSync(MEMBERS_FILE, JSON.stringify(initialMembers, null, 2));
}

// 获取案例列表
app.get('/api/cases', (req, res) => {
    try {
        const data = fs.readFileSync(CASES_FILE, 'utf8');
        const cases = JSON.parse(data);
        
        // 支持分类筛选
        if (req.query.category) {
            const filtered = cases.filter(c => c.category === req.query.category);
            return res.json(filtered);
        }
        
        res.json(cases);
    } catch (error) {
        res.status(500).json({ error: '读取案例数据失败' });
    }
});

// 获取单个案例
app.get('/api/cases/:id', (req, res) => {
    try {
        const data = fs.readFileSync(CASES_FILE, 'utf8');
        const cases = JSON.parse(data);
        const caseItem = cases.find(c => c.id === parseInt(req.params.id));
        
        if (!caseItem) {
            return res.status(404).json({ error: '案例不存在' });
        }
        
        // 增加浏览量
        caseItem.views++;
        fs.writeFileSync(CASES_FILE, JSON.stringify(cases, null, 2));
        
        res.json(caseItem);
    } catch (error) {
        res.status(500).json({ error: '读取案例数据失败' });
    }
});

// 添加案例
app.post('/api/cases', (req, res) => {
    try {
        const data = fs.readFileSync(CASES_FILE, 'utf8');
        const cases = JSON.parse(data);
        
        const newCase = {
            id: Date.now(),
            ...req.body,
            views: 0,
            likes: 0,
            date: new Date().toISOString().split('T')[0]
        };
        
        cases.unshift(newCase);
        fs.writeFileSync(CASES_FILE, JSON.stringify(cases, null, 2));
        
        res.json(newCase);
    } catch (error) {
        res.status(500).json({ error: '添加案例失败' });
    }
});

// 点赞案例
app.post('/api/cases/:id/like', (req, res) => {
    try {
        const data = fs.readFileSync(CASES_FILE, 'utf8');
        const cases = JSON.parse(data);
        const caseItem = cases.find(c => c.id === parseInt(req.params.id));
        
        if (!caseItem) {
            return res.status(404).json({ error: '案例不存在' });
        }
        
        caseItem.likes++;
        fs.writeFileSync(CASES_FILE, JSON.stringify(cases, null, 2));
        
        res.json({ likes: caseItem.likes });
    } catch (error) {
        res.status(500).json({ error: '点赞失败' });
    }
});

// 获取分类列表
app.get('/api/categories', (req, res) => {
    try {
        const data = fs.readFileSync(CASES_FILE, 'utf8');
        const cases = JSON.parse(data);
        const categories = [...new Set(cases.map(c => c.category))];
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: '获取分类失败' });
    }
});

// 获取成员列表
app.get('/api/members', (req, res) => {
    try {
        const data = fs.readFileSync(MEMBERS_FILE, 'utf8');
        const members = JSON.parse(data);
        res.json(members);
    } catch (error) {
        res.status(500).json({ error: '读取成员数据失败' });
    }
});

// 服务器启动
app.listen(PORT, () => {
    console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
    console.log(`📁 静态文件服务: http://localhost:${PORT}/index.html`);
    console.log(`📋 API文档:`);
    console.log(`   - GET  /api/cases        获取案例列表`);
    console.log(`   - GET  /api/cases/:id    获取单个案例`);
    console.log(`   - POST /api/cases        添加案例`);
    console.log(`   - POST /api/cases/:id/like  点赞案例`);
    console.log(`   - GET  /api/categories   获取分类列表`);
    console.log(`   - GET  /api/members      获取成员列表`);
});