migrate(
  (app) => {
    const groups = new Collection({
      name: "groups",
      type: "base",
      listRule: "",
      viewRule: "",
      createRule: "",
      updateRule: "",
      deleteRule: "",
      fields: [
        new TextField({ name: "name", required: true }),
        new TextField({ name: "inviteCode", required: true }),
        new DateField({ name: "expiresAt", required: true }),
      ],
    });
    app.save(groups);

    const members = new Collection({
      name: "members",
      type: "base",
      listRule: "",
      viewRule: "",
      createRule: "",
      updateRule: "",
      deleteRule: "",
      fields: [
        new RelationField({ name: "groupId", collectionId: groups.id, required: true, cascadeDelete: true }),
        new TextField({ name: "name", required: true }),
      ],
    });
    app.save(members);

    const expenses = new Collection({
      name: "expenses",
      type: "base",
      listRule: "",
      viewRule: "",
      createRule: "",
      updateRule: "",
      deleteRule: "",
      fields: [
        new RelationField({ name: "groupId", collectionId: groups.id, required: true, cascadeDelete: true }),
        new TextField({ name: "description", required: true }),
        new NumberField({ name: "amount", required: true }),
        new RelationField({ name: "paidBy", collectionId: members.id, required: true, cascadeDelete: true }),
        new BoolField({ name: "splitEqually", default: true }),
      ],
    });
    app.save(expenses);
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId("expenses"));
    app.delete(app.findCollectionByNameOrId("members"));
    app.delete(app.findCollectionByNameOrId("groups"));
  }
);
