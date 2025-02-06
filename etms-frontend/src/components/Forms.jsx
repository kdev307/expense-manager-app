import React from "react";

function Forms() {
    const handleSubmit = () => {};
    return (
        <div>
            <form action="#" onSubmit={handleSubmit}>
                <div>
                    <label>
                        First Name
                        <input type="text" />
                    </label>
                    <label>
                        Last Name
                        <input type="text" />
                    </label>
                    <label>
                        Email
                        <input type="text" />
                    </label>
                    <label>
                        Password
                        <input type="text" />
                    </label>
                </div>
            </form>
        </div>
    );
}

export default Forms;
