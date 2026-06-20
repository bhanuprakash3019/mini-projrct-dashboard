const mongoose = require('mongoose');
const { getDbType, getSqliteDb } = require('../config/db');

// --- MongoDB / Mongoose Schema Definition ---
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, default: 'Pending', enum: ['Pending', 'In Progress', 'Completed'] },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  created_at: { type: Date, default: Date.now }
});

const MongoTask = mongoose.model('Task', TaskSchema);

// Helper to convert mongoose query structures to sqlite where clauses
function buildSqliteWhere(filter) {
  let whereClauses = [];
  let params = [];

  if (filter.user_id) {
    whereClauses.push('user_id = ?');
    params.push(filter.user_id);
  }

  if (filter.status) {
    whereClauses.push('status = ?');
    params.push(filter.status);
  }

  // Handle Search Query ($or syntax)
  if (filter.$or) {
    const searchConditions = [];
    filter.$or.forEach(cond => {
      const key = Object.keys(cond)[0];
      const regexVal = cond[key];
      // Mongoose regex matches are converted to SQLite LIKE syntax
      // Assuming regexVal is like /searchterm/i, extract clean string
      let searchStr = '';
      if (regexVal instanceof RegExp) {
        searchStr = regexVal.source;
      } else if (regexVal && regexVal.$regex) {
        searchStr = regexVal.$regex;
      } else {
        searchStr = String(regexVal);
      }
      // Strip any regex symbols
      searchStr = searchStr.replace(/^\^|\$$/g, '');
      
      searchConditions.push(`${key} LIKE ?`);
      params.push(`%${searchStr}%`);
    });

    if (searchConditions.length > 0) {
      whereClauses.push(`(${searchConditions.join(' OR ')})`);
    }
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  return { whereSql, params };
}

// --- SQLite Adapter for Task Model ---
const SqliteTask = {
  find: async (filter, options = {}) => {
    const db = getSqliteDb();
    const { whereSql, params } = buildSqliteWhere(filter);

    // Sorting
    let orderSql = 'ORDER BY created_at DESC'; // default
    if (options.sort) {
      const sortFields = Object.keys(options.sort);
      if (sortFields.length > 0) {
        const field = sortFields[0];
        const dir = options.sort[field] === -1 || options.sort[field] === 'desc' ? 'DESC' : 'ASC';
        orderSql = `ORDER BY ${field} ${dir}`;
      }
    }

    // Pagination
    let limitSql = '';
    if (options.limit !== undefined) {
      limitSql += ` LIMIT ${options.limit}`;
    }
    if (options.skip !== undefined) {
      limitSql += ` OFFSET ${options.skip}`;
    }

    const querySql = `SELECT * FROM tasks ${whereSql} ${orderSql}${limitSql}`;

    return new Promise((resolve, reject) => {
      db.all(querySql, params, (err, rows) => {
        if (err) return reject(err);
        const mapped = rows.map(row => ({
          _id: row.id,
          id: row.id,
          title: row.title,
          description: row.description,
          status: row.status,
          user_id: row.user_id,
          created_at: new Date(row.created_at)
        }));
        resolve(mapped);
      });
    });
  },

  countDocuments: async (filter) => {
    const db = getSqliteDb();
    const { whereSql, params } = buildSqliteWhere(filter);
    const querySql = `SELECT COUNT(*) as count FROM tasks ${whereSql}`;

    return new Promise((resolve, reject) => {
      db.get(querySql, params, (err, row) => {
        if (err) return reject(err);
        resolve(row ? row.count : 0);
      });
    });
  },

  findById: async (id) => {
    const db = getSqliteDb();
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
        if (err) return reject(err);
        if (!row) return resolve(null);
        resolve({
          _id: row.id,
          id: row.id,
          title: row.title,
          description: row.description,
          status: row.status,
          user_id: row.user_id,
          created_at: new Date(row.created_at)
        });
      });
    });
  },

  create: async (taskData) => {
    const db = getSqliteDb();
    const { title, description, status, user_id } = taskData;
    const taskStatus = status || 'Pending';
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)`,
        [title, description, taskStatus, user_id],
        function (err) {
          if (err) return reject(err);
          resolve({
            _id: this.lastID,
            id: this.lastID,
            title,
            description,
            status: taskStatus,
            user_id,
            created_at: new Date()
          });
        }
      );
    });
  },

  findByIdAndUpdate: async (id, updateData, options = {}) => {
    const db = getSqliteDb();
    const keys = Object.keys(updateData);
    if (keys.length === 0) return null;

    const setClauses = keys.map(k => `${k} = ?`).join(', ');
    const params = keys.map(k => updateData[k]);
    params.push(id);

    return new Promise((resolve, reject) => {
      db.run(`UPDATE tasks SET ${setClauses} WHERE id = ?`, params, function (err) {
        if (err) return reject(err);
        
        // Find updated row to return it
        db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
          if (err) return reject(err);
          if (!row) return resolve(null);
          resolve({
            _id: row.id,
            id: row.id,
            title: row.title,
            description: row.description,
            status: row.status,
            user_id: row.user_id,
            created_at: new Date(row.created_at)
          });
        });
      });
    });
  },

  findByIdAndDelete: async (id) => {
    const db = getSqliteDb();
    return new Promise((resolve, reject) => {
      // Fetch task before deleting it
      db.get(`SELECT * FROM tasks WHERE id = ?`, [id], (err, row) => {
        if (err) return reject(err);
        if (!row) return resolve(null);

        db.run(`DELETE FROM tasks WHERE id = ?`, [id], (err) => {
          if (err) return reject(err);
          resolve({
            _id: row.id,
            id: row.id,
            title: row.title,
            description: row.description,
            status: row.status,
            user_id: row.user_id,
            created_at: new Date(row.created_at)
          });
        });
      });
    });
  }
};

// --- Export Unified Interface ---
module.exports = {
  find: async (filter, options = {}) => {
    if (getDbType() === 'mongodb') {
      let query = MongoTask.find(filter);
      if (options.sort) query = query.sort(options.sort);
      if (options.skip !== undefined) query = query.skip(options.skip);
      if (options.limit !== undefined) query = query.limit(options.limit);
      return await query.exec();
    }
    return await SqliteTask.find(filter, options);
  },

  countDocuments: async (filter) => {
    if (getDbType() === 'mongodb') {
      return await MongoTask.countDocuments(filter);
    }
    return await SqliteTask.countDocuments(filter);
  },

  findById: async (id) => {
    if (getDbType() === 'mongodb') {
      return await MongoTask.findById(id);
    }
    return await SqliteTask.findById(id);
  },

  create: async (taskData) => {
    if (getDbType() === 'mongodb') {
      return await MongoTask.create(taskData);
    }
    return await SqliteTask.create(taskData);
  },

  findByIdAndUpdate: async (id, updateData, options = {}) => {
    if (getDbType() === 'mongodb') {
      // new: true returns the modified document rather than original
      return await MongoTask.findByIdAndUpdate(id, updateData, { new: true, ...options });
    }
    return await SqliteTask.findByIdAndUpdate(id, updateData, options);
  },

  findByIdAndDelete: async (id) => {
    if (getDbType() === 'mongodb') {
      return await MongoTask.findByIdAndDelete(id);
    }
    return await SqliteTask.findByIdAndDelete(id);
  }
};
