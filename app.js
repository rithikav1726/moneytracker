

// API CONTROLLER

const apiCrtl = (function(){

    const API_URL=`https://68acadc4b996fea1c08a9ff8.mockapi.io/moneytracker`
    const data = {totalMoney:0, currentItem:null}
    return  {
        // get 
        async getItems(){
            const res = await fetch(API_URL)

            return await(res.json())
        },
        async postItem(newitem){
            const res = await fetch(API_URL, {
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify(newitem)

            })

            return await res.json()
        },

        getTotalMoney: async function(){
            let arr= await this.getItems()
            let total=0
            if (arr.length >0){
                arr.forEach(function(item){
                    total+=item.money;
                })
            }
            else 
                total=0;

            data.totalMoney=total;
            return total;
        },
        setCurrentItem:function(itemId){
            data.currentItem=itemId;
        },
        getCurrentItem:function(){
            return data.currentItem;
        },
        updateItemCtrl:async function(){
            updating=UICrtl.getItemInput()
            updateItem={
                name:updating.name,
                money:updating.money
            }
            const res = await fetch(`${API_URL}/${this.getCurrentItem()}`, {
                method:'PUT',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify(updateItem)

            })

            return await res.json()
        },

        deleteItemCtrl: async function(){
            
            const res= await fetch(`${API_URL}/${this.getCurrentItem()}`,{
                method:'DELETE',
                headers:{'Content-Type':'application/json'}
            })

            return await res.json()
        },
        clearAllItemCtrl: async function(){
            let items = await this.getItems()
            
            for (let item of items) {
                await fetch(`${API_URL}/${item.id}`, {
                    method:'DELETE',
                    headers:{'Content-Type':'application/json'}
                })
            }
        }



    }

})()



// UI CONTROLLER

const UICrtl = (function(){

    return {
        populateItemList: function(items){
            
            let html = "";

            items.forEach(function(item){
               
                html += ` 
                <li class="collection-item" id=item-${item.id}>
                    <strong>${item.name}</strong> :
                    <em>${item.money} RS</em>
                    <a href="#" class="secondary-content">
                        <i class="fa-solid fa-pencil edit-item"></i>
                    </a>
                </li> `;

            });
            document.querySelector("#item-list").innerHTML = html;
        },
        showEditState: function(){
            document.querySelector(".add-btn").style.display = "none";
            document.querySelector(".extra-btn").style.display = "block";
           
        },

        fillform: async function(e){
            const idSelected=Number(e.target.parentNode.parentNode.id.slice(5));
            apiCrtl.setCurrentItem(idSelected);
            const items=await apiCrtl.getItems()
            const nameSelected= items => {
                for(let i =0;i< items.length;i++){
                    if(items[i].id == idSelected){
                        return items[i].name
                    }
                }
            }
            const moneySelected = items => {
                for(let i =0;i< items.length;i++){
                    if(items[i].id == idSelected)
                        return items[i].money
                }
            }
       

            document.querySelector("#item-name").value=nameSelected(items)
            document.querySelector("#item-money").value=moneySelected(items)
        },

        backbutton:function(){
            document.querySelector("#item-name").value=""
            document.querySelector("#item-money").value=""


            document.querySelector(".add-btn").style.display = "block";
            document.querySelector(".extra-btn").style.display = "none";

            apiCrtl.setCurrentItem(null)
   
        },

        clearEditState:function(){
            document.querySelector(".add-btn").style.display = "inline";
            document.querySelector(".extra-btn").style.display = "none";
            
        },
        getItemInput: function(){
            return {
                name:document.querySelector("#item-name").value,
                money:Number(document.querySelector("#item-money").value),
            }
        },
        clearInputState:function(){
            document.querySelector("#item-name").value = "";
            document.querySelector("#item-money").value = "";
        },
        addListItem: function(newItem){
            
            // Create a li element
            const li = document.createElement("li");

            // Add class to li
            li.className = "collection-item";

            // Add ID to li
            li.id = `item-${newItem.id}`;

            // Insert HTML
            li.innerHTML = `
             <strong>${newItem.name}</strong> :
                    <em>${newItem.money} RS</em>
                    <a href="#" class="secondary-content">
                        <i class="fa-solid fa-pencil edit-item"></i>
                    </a>
            `;

            // Insert into the ul
            document.querySelector("#item-list").appendChild(li);
        },
        showTotalMoney: function(totalMoney){
            document.querySelector(".total-money").innerText = totalMoney;
        },
        updateUICrtl: async function(updateItem){
            let idSearch=`item-${apiCrtl.getCurrentItem()}`
            updating=this.getItemInput()
            let items=await apiCrtl.getItems()
            document.querySelectorAll(".collection-item").forEach(function(item){
                if(item.id==idSearch){
                    item.children[0].innerText=updateItem.name;
                    item.children[1].innerText=`${updateItem.money}  RS`;
                } 
            })
        },
        deleteUICrtl:function(){
            let idSearch=`item-${apiCrtl.getCurrentItem()}`
            document.querySelectorAll(".collection-item").forEach(function(item){
                if(item.id==idSearch){
                   item.remove()
                } 
            })
        },
        clearAllUICrtl:function(){
            document.querySelector("#item-list").innerHTML='';
        }
    }


})();


// APP CONTROLLER

const App = (function(){


    const loadEventListeners = function(){

        // Add item Event
        document.querySelector(".add-btn").addEventListener("click", itemAddSubmit);

        // Edit icon click
        document.querySelector("#item-list").addEventListener("click", itemEditClick);

        //update button event
        document.querySelector(".update-btn").addEventListener("click", updateItemClick)

        //Back button event
        document.querySelector(".back-btn").addEventListener("click", backItemClick)

        //Delete button event
        document.querySelector(".delete-btn").addEventListener("click", deleteItemClick)

        //Clear All event
        document.querySelector(".clear-btn").addEventListener("click", clearAllItemClick)

      
    }

    const itemAddSubmit = async function(e){
        e.preventDefault();

        // Get the input value

        const input = UICrtl.getItemInput();

        // Validation

        if(input.name === "" || input.money === ""){
            alert("Please fill the fields")
        }else{
            
            // POST TO API
            let newItem = await apiCrtl.postItem({name:input.name,money:parseInt(input.money)})
            
            // Add Item to UI
            UICrtl.addListItem(newItem);

            // Get the total money
            const totalMoney = await apiCrtl.getTotalMoney();

            // Update the total money in ui
            UICrtl.showTotalMoney(totalMoney);

            // Clear a UI Input
            UICrtl.clearInputState();
        }
    }

    const itemEditClick = function(e){
        if(e.target.classList.contains("edit-item")){
            UICrtl.showEditState();
            UICrtl.fillform(e);
        }
    }

   const updateItemClick = async function(e){
       // update in api
       const udpatedItem=await apiCrtl.updateItemCtrl();
       
       //update in Ui controller
       UICrtl.updateUICrtl(udpatedItem)

       //Update Total
       totalMoney = await apiCrtl.getTotalMoney();
       UICrtl.showTotalMoney(totalMoney);
       
       //Bring back to usual state
       UICrtl.backbutton()
   }

   const deleteItemClick=async function(){
        //delete in api controler 
        const deletedItem=await apiCrtl.deleteItemCtrl()

        //delete in Ui controller
        UICrtl.deleteUICrtl()

       //Update Total
       totalMoney = await apiCrtl.getTotalMoney();
       UICrtl.showTotalMoney(totalMoney);
       
       //Bring back to usual state
       UICrtl.backbutton()
   }

   const backItemClick = function(){
        UICrtl.backbutton()
   }

   const clearAllItemClick=  async function(){
        //clear all in api 
        await apiCrtl.clearAllItemCtrl()

        // clear all in Ui controller
        UICrtl.clearAllUICrtl()

        //Update Total
       totalMoney = await apiCrtl.getTotalMoney();
       UICrtl.showTotalMoney(totalMoney);
       
       //Bring back to usual state
       UICrtl.backbutton()

       document.querySelector("h5").style.display="block"


   }
    return {
        start: async function(){

            // Clear the button
            UICrtl.clearEditState();

            const items = await apiCrtl.getItems();
            

            if(items.length > 0){
                UICrtl.populateItemList(items);

                const totalMoney = await apiCrtl.getTotalMoney();
                UICrtl.showTotalMoney(totalMoney);
            }
            else{
                 document.querySelector("h5").style.display="block"
                 UICrtl.showTotalMoney(0);
            }
            loadEventListeners();
        }
    }

})();


App.start();