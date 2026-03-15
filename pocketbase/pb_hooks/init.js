// Хук инициализации коллекций
onBootstrap((e) => {
  const collections = $app.findCollectionsByFilter({});
  
  if (collections.length === 0) {
    console.log("Создаём коллекции...");
    
    // Groups
    const groups = new Collection();
    groups.name = "groups";
    groups.fields = [
      new Field({name: "name", type: "text", required: true}),
      new Field({name: "inviteCode", type: "text", required: true, unique: true}),
      new Field({name: "expiresAt", type: "date", required: true})
    ];
    groups.listRule = "true";
    groups.createRule = "true";
    $app.save(groups);
    
    // Members
    const members = new Collection();
    members.name = "members";
    members.fields = [
      new Field({name: "groupId", type: "relation", required: true, relationCollectionId: groups.id}),
      new Field({name: "name", type: "text", required: true})
    ];
    members.listRule = "true";
    members.createRule = "true";
    $app.save(members);
    
    // Expenses
    const expenses = new Collection();
    expenses.name = "expenses";
    expenses.fields = [
      new Field({name: "groupId", type: "relation", required: true, relationCollectionId: groups.id}),
      new Field({name: "description", type: "text", required: true}),
      new Field({name: "amount", type: "number", required: true}),
      new Field({name: "paidBy", type: "relation", required: true, relationCollectionId: members.id}),
      new Field({name: "splitEqually", type: "bool", default: true})
    ];
    expenses.listRule = "true";
    expenses.createRule = "true";
    $app.save(expenses);
    
    console.log("Коллекции созданы!");
  }
});
