
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.22cwbsp.mongodb.net/?appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true },
});

async function run() {
  try {
    await client.connect();
    const ItemsCollection = client.db('ItemsDB').collection('items');
  const RecoveredCollection = client.db('ItemsDB').collection('recovered');
    
     
app.get('/items', async (req, res) => {
  try {
    if (!ItemsCollection) {
      return res.status(503).json({ message: 'Database not ready' });
    }

    
    const email = req.query.email;

    let query = {};
    if (email) {
      query = { email: email };
    }

    const items = await ItemsCollection.find(query)
      .sort({ date: -1 })
      .toArray();

    res.status(200).json(items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch items' });
  }
});

app.get('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

    const item = await ItemsCollection.findOne({ _id: new ObjectId(id) });
    if (!item) return res.status(404).json({ message: "Item not found" });

    res.status(200).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch item" });
  }
});

//post items
app.post('/items', async (req, res) => {
  try {
    const item = req.body;

    
    item.date = new Date(item.date);

    const result = await ItemsCollection.insertOne(item);
    res.status(200).json({ insertedId: result.insertedId });
  } catch (error) {
    res.status(500).json({ message: 'Failed to add item' });
  }
});

// Getting items by category
app.get('/items/category/:category', async (req, res) => {
  try {
    if (!ItemsCollection) {
      return res.status(503).json({ message: 'Database not ready' });
    }

    const { category } = req.params;

    const items = await ItemsCollection.find({ category })
      .sort({ date: -1 }) 
      .toArray();

    res.status(200).json(items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch items by category' });
  }
});

app.get('/recovered', async (req, res) => {
  try {
    if (!RecoveredCollection) {
      return res.status(503).json({ message: 'Recovered collection not ready' });
    }

    const recoveredItems = await RecoveredCollection.find({})
      .sort({ date: -1 }) 
      .toArray();

    res.status(200).json(recoveredItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch recovered items' });
  }
});
 


app.patch('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; 

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

    const result = await ItemsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update item status" });
  }
});


app.post('/recoveries', async (req, res) => {
  try {
    const recoveryData = req.body;

    
    if (!recoveryData.itemId || !recoveryData.recoveredByName) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const result = await RecoveredCollection.insertOne(recoveryData);

    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save recovery info" });
  }
});



//my posts apisss

app.get('/myposts', async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) return res.status(400).json({ message: "Email is required" });

    
    const userItems = await ItemsCollection.find({ contactEmail: email })
      .sort({ date: -1 }) 
      .toArray();

    res.status(200).json(userItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch user posts" });
  }
});





app.delete('/myposts/:id', async (req, res) => {
  try {
    const id = req.params.id;
    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

    const result = await ItemsCollection.deleteOne({ _id: new ObjectId(id) });
    res.status(200).json(result); 
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete post" });
  }
});


app.get('/myposts/:id', async (req, res) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

    const item = await ItemsCollection.findOne({ _id: new ObjectId(id) });

    if (!item) return res.status(404).json({ message: "Item not found" });

    res.status(200).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch post" });
  }
});



app.put('/myposts/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const updates = req.body;

    if (!ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid ID" });

    if (updates.date) updates.date = new Date(updates.date); 

    const result = await ItemsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update post" });
  }
});









    console.log("MongoDB connected and API ready!");
  } finally {
    
  }
}
run().catch(console.dir);

app.get('/', (req, res) => res.send('Profile server is running'));

app.listen(port, () => console.log(`Server running on port ${port}`));



