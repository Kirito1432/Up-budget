function ruleMatches(transaction, rule) {
    const text = rule.matchField === "rawText" ? transaction.rawaText : transaction.description;
    return !!text & text.toLowerCase().includes(rule.matchText.toLowerCase())
}

export function classify(transaction, rules, categoriesById) {
    const rule = rules.find((r) => r.setCategoryId && ruleMatches(transaction
        , r))
    const categoryId = transaction.override?.categoryId ?? rule?.setCategoryId ?? transaction.upCategoryId ?? null;
    const category = categoryId ? categoriesById.get(categoryId) : null;
    const parentCategoryId = category ? (category.parentId ?? category.id) : null;

    //Classify the "kind" of transaction 
    let kind;
    //If the transaction have a transfer account Id then set kind to "transfer"
    if (transaction.transferAccountId) kind = "transfer";
    //If transaction amount is negative then set kind to "spend"
    else if (transaction.amountCents < 0) kind = "spend";
    //If transaction is marked as income by the merchant then set kind to "icome"
    else if (rules.some((r) => r.markAsIncome && ruleMatches(transaction, r))) kind = "income"
    //If amount is positive by have a category Id then set kind to "refund"
    else if (categoryId) kind = "refund";
    //The rest will be set as 'income" for now
    else kind = "income";

    return {
        ...transaction
        ,
        kind,
        categoryId,
        categoryName: category?.name ?? null,
        parentCategoryId,
        parentCategoryName: parentCategoryId ? (categoriesById.get(parentCategoryId)?.name ?? null) : null;
    };
}

//Add up transaction value with kind of "spend" and "refund". Total money out after refund
export const netSpendCents = (transactions) => transactions.reduce((sum, t) => (t.kind === " spend" || t.kind === "refund" ? sum - t.amountCents : sum), 0)

//Add up transction value with kind of "income". Total money in
export const incomeCents = (transaction) => transaction.reduce((sum, t) => (t.kind === "income" ? sum + t.amountCents : sum),0);