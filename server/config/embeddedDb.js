const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'cybershield_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory cache synced with disk
let store = {
  users: [],
  scans: [],
  findings: [],
  incidents: []
};

const loadStore = () => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      store = JSON.parse(content);
    } else {
      saveStore();
    }
  } catch (e) {
    console.error('Embedded DB load error:', e.message);
  }
};

const saveStore = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch (e) {
    console.error('Embedded DB save error:', e.message);
  }
};

loadStore();

class QueryBuilder {
  constructor(collectionName, items) {
    this.collectionName = collectionName;
    this.items = [...items];
    this.populates = [];
    this.sortCriteria = null;
    this.limitCount = null;
  }

  populate(field, selectFields) {
    this.populates.push({ field, selectFields });
    return this;
  }

  select(fields) {
    // fields like '-password' or 'username email'
    if (typeof fields === 'string') {
      const parts = fields.trim().split(/\s+/);
      const isExclude = parts.some(p => p.startsWith('-'));
      this.items = this.items.map(item => {
        const copy = { ...item };
        if (isExclude) {
          parts.forEach(p => {
            if (p.startsWith('-')) delete copy[p.substring(1)];
          });
        } else {
          const selected = { _id: copy._id, id: copy.id };
          parts.forEach(p => {
            if (copy[p] !== undefined) selected[p] = copy[p];
          });
          return selected;
        }
        return copy;
      });
    }
    return this;
  }

  sort(criteria) {
    this.sortCriteria = criteria;
    if (criteria && typeof criteria === 'object') {
      const field = Object.keys(criteria)[0];
      const dir = criteria[field]; // -1 or 1
      this.items.sort((a, b) => {
        const valA = new Date(a[field] || 0).getTime() || a[field];
        const valB = new Date(b[field] || 0).getTime() || b[field];
        if (valA < valB) return dir === -1 ? 1 : -1;
        if (valA > valB) return dir === -1 ? -1 : 1;
        return 0;
      });
    }
    return this;
  }

  limit(n) {
    this.limitCount = n;
    return this;
  }

  async exec() {
    let results = [...this.items];
    if (this.limitCount !== null) {
      results = results.slice(0, this.limitCount);
    }

    // Handle populates
    for (const pop of this.populates) {
      const { field, selectFields } = pop;
      results = results.map(item => {
        const copy = { ...item };
        if (field === 'findings' && Array.isArray(copy.findings)) {
          copy.findings = copy.findings.map(fid => {
            const found = store.findings.find(f => f._id.toString() === fid.toString() || f.id === fid);
            return found ? { ...found } : fid;
          });
        } else if (field === 'user' && copy.user) {
          const u = store.users.find(u => u._id.toString() === copy.user.toString() || u.id === copy.user);
          if (u) {
            const uCopy = { ...u };
            delete uCopy.password;
            copy.user = uCopy;
          }
        }
        return copy;
      });
    }

    return results;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

function createModel(collectionName) {
  function ModelConstructor(data = {}) {
    this._id = data._id || crypto.randomBytes(12).toString('hex');
    this.id = this._id;
    this.createdAt = data.createdAt || new Date();
    Object.assign(this, data);

    this.save = async function () {
      const list = store[collectionName];
      const idx = list.findIndex(i => i._id.toString() === this._id.toString());
      const plainObj = { ...this };
      delete plainObj.save;
      if (idx >= 0) {
        list[idx] = plainObj;
      } else {
        list.push(plainObj);
      }
      saveStore();
      return this;
    };
  }

  ModelConstructor.create = async function (data) {
    const instance = new ModelConstructor(data);
    await instance.save();
    return instance;
  };

  ModelConstructor.find = function (filter = {}) {
    let items = store[collectionName] || [];
    if (Object.keys(filter).length > 0) {
      items = items.filter(item => {
        for (const [k, v] of Object.entries(filter)) {
          if (k === '$or' && Array.isArray(v)) {
            const orMatch = v.some(subFilter => {
              for (const [subK, subV] of Object.entries(subFilter)) {
                if (item[subK] === subV) return true;
              }
              return false;
            });
            if (!orMatch) return false;
            continue;
          }
          if (v && typeof v === 'object' && v.$in) {
            if (!v.$in.includes(item[k])) return false;
            continue;
          }
          if (item[k] !== undefined) {
            const itemVal = item[k]?.toString?.() ?? item[k];
            const filterVal = v?.toString?.() ?? v;
            if (itemVal !== filterVal) return false;
          } else {
            return false;
          }
        }
        return true;
      });
    }
    return new QueryBuilder(collectionName, items);
  };

  ModelConstructor.findOne = function (filter = {}) {
    const qb = ModelConstructor.find(filter);
    const origExec = qb.exec.bind(qb);
    qb.exec = async () => {
      const items = await origExec();
      const first = items[0] || null;
      if (first) {
        const inst = new ModelConstructor(first);
        return inst;
      }
      return null;
    };
    return qb;
  };

  ModelConstructor.findById = function (id) {
    return ModelConstructor.findOne({ _id: id });
  };

  ModelConstructor.findByIdAndUpdate = async function (id, update, options = {}) {
    const instance = await ModelConstructor.findById(id);
    if (!instance) return null;
    Object.assign(instance, update);
    await instance.save();
    return instance;
  };

  ModelConstructor.findByIdAndDelete = async function (id) {
    const list = store[collectionName];
    const idx = list.findIndex(i => i._id.toString() === id.toString());
    if (idx >= 0) {
      const removed = list.splice(idx, 1)[0];
      saveStore();
      return removed;
    }
    return null;
  };

  ModelConstructor.insertMany = async function (items) {
    const saved = [];
    for (const item of items) {
      const inst = new ModelConstructor(item);
      await inst.save();
      saved.push(inst);
    }
    return saved;
  };

  ModelConstructor.deleteMany = async function (filter = {}) {
    const list = store[collectionName];
    if (Object.keys(filter).length === 0) {
      store[collectionName] = [];
      saveStore();
      return { deletedCount: list.length };
    }
    const key = Object.keys(filter)[0];
    const val = filter[key]?.toString?.() ?? filter[key];
    const initialLen = list.length;
    store[collectionName] = list.filter(item => {
      const itemVal = item[key]?.toString?.() ?? item[key];
      return itemVal !== val;
    });
    saveStore();
    return { deletedCount: initialLen - store[collectionName].length };
  };

  ModelConstructor.countDocuments = async function (filter = {}) {
    const qb = ModelConstructor.find(filter);
    const items = await qb.exec();
    return items.length;
  };

  return ModelConstructor;
}

module.exports = {
  isEmbedded: true,
  createModel,
  store,
  saveStore
};
