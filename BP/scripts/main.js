
import { world, system } from "@minecraft/server";

const previousEquipment = new Map();
const announced = new Set();

const slots = ["head", "chest", "legs", "feet"];

function getEquipment(player) {
    const equipment = player.getComponent("minecraft:equippable");

    if (!equipment) return null;

    return slots.map(slot => {
        const item = equipment.getEquipment(slot);
        return item ? `${item.typeId}:${item.amount}` : "empty";
    });
}

system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
        try {
            const current = getEquipment(player);
            if (!current) continue;

            if (!announced.has(player.id)) {
                announced.add(player.id);
                player.sendMessage("§a[Armor Swap] Script loaded!");
            }

            const previous = previousEquipment.get(player.id);

            if (previous && current.some((item, index) =>
                item !== previous[index]
            )) {
                player.sendMessage("§e[Armor Swap] Equipment change detected!");

                try {
                    player.playAnimation(
                        "animation.player.armor_equip"
                    );
                } catch (error) {
                    player.sendMessage(
                        "§cAnimation error: " + String(error)
                    );
                    console.warn(String(error));
                }
            }

            previousEquipment.set(player.id, current);

        } catch (error) {
            console.warn("Armor swap error: " + String(error));
        }
    }
}, 1);

world.afterEvents.playerLeave.subscribe(event => {
    previousEquipment.delete(event.playerId);
    announced.delete(event.playerId);
});
