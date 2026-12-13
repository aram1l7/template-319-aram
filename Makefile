###############################
# Common defaults/definitions #
###############################

# Checks two given strings for equality.
eq = $(if $(or $(1),$(2)),$(and $(findstring $(1),$(2)),\
                                $(findstring $(2),$(1))),1)




###########
# Aliases #
###########

down: docker.down


up: docker.up




###################
# Docker commands #
###################

# Stop containers without removing persistent database data.
#
# Usage:
#	make docker.down

docker.down:
	docker compose down


# Build and run the complete environment with two GraphQL gateway replicas.
#
# Usage:
#	make docker.up [( [background=no]
#	                | background=yes [log=(no|yes)] )]

docker.up:
	docker compose up --build --scale app=2 $(if $(call eq,$(background),yes),-d,)
ifeq ($(background),yes)
ifeq ($(log),yes)
	docker compose logs -f
endif
endif




##################
# .PHONY section #
##################

.PHONY: down up \
        docker.down docker.up
